"use server"

import { db } from "@/db/drizzle";
import { certificateRegistration } from "@/db/schema";
import {auth} from "@/lib/auth";
import { eq } from "drizzle-orm";
import { sendCertificateEmail } from "@/lib/email";
import { extractFormData, validateCertificateForm, validateServerCertificateData, VALIDATION_ERRORS, type ServerActionResult } from "@/lib/validations/certificate";
import { headers } from "next/headers";

export async function registerCertificate(formData: FormData): Promise<ServerActionResult> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(), 
    });
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: VALIDATION_ERRORS.UNAUTHORIZED,
      };
    }

    // Extract and validate form data
    const rawData = extractFormData(formData)
    const formValidation = validateCertificateForm(rawData)
    
    if (!formValidation.success) {
      return {
        success: false,
        error: formValidation.error,
        fieldErrors: formValidation.fieldErrors,
      }
    }

    // Validate server-side data with userId
    const serverData = { ...formValidation.data!, userId: session.user.id }
    const serverValidation = validateServerCertificateData(serverData)
    
    if (!serverValidation.success) {
      return {
        success: false,
        error: serverValidation.error || VALIDATION_ERRORS.INVALID_DATA,
      }
    }

    const validatedData = serverValidation.data!

    // Save to database
    const [registration] = await db
      .insert(certificateRegistration)
      .values({
        userId: validatedData.userId,
        name: validatedData.name,
        email: validatedData.email,
        school: validatedData.school,
        district: validatedData.district,
      })
      .returning()

    // Send email
    const emailSent = await sendCertificateEmail({
      to: validatedData.email,
      name: validatedData.name,
      school: validatedData.school,
      district: validatedData.district,
    })

    // Update email sent status
    if (emailSent) {
      await db
        .update(certificateRegistration)
        .set({ emailSent: true })
        .where(eq(certificateRegistration.id, registration.id))
    }

    return { 
      success: true, 
      data: registration,
    }
  } catch (error) {
    console.error("Certificate registration error:", error)
    return {
      success: false,
      error: VALIDATION_ERRORS.REGISTRATION_FAILED,
    }
  }
}