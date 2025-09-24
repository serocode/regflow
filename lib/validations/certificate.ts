import { z } from "zod"

export const certificateRegistrationSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(254, "Email must be less than 254 characters")
    .toLowerCase()
    .trim(),
  
  school: z
    .string()
    .min(1, "School name is required")
    .min(2, "School name must be at least 2 characters")
    .max(200, "School name must be less than 200 characters")
    .trim(),
  
  district: z
    .string()
    .min(1, "District is required")
    .min(2, "District must be at least 2 characters")
    .max(100, "District must be less than 100 characters")
    .trim(),
})

// Server-side validation schema (includes userId)
export const serverCertificateRegistrationSchema = certificateRegistrationSchema.extend({
  userId: z.string().min(1, "User ID is required"),
})

// Database insert schema (includes optional fields)
export const dbCertificateRegistrationSchema = serverCertificateRegistrationSchema.extend({
  id: z.number().optional(),
  emailSent: z.boolean().default(false),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

// Email data schema
export const certificateEmailSchema = z.object({
  to: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required"),
  school: z.string().min(1, "School is required"),
  district: z.string().min(1, "District is required"),
})

// Server action result schema
export const serverActionResultSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
})

// Types derived from schemas
export type CertificateRegistrationForm = z.infer<typeof certificateRegistrationSchema>
export type ServerCertificateRegistration = z.infer<typeof serverCertificateRegistrationSchema>
export type DBCertificateRegistration = z.infer<typeof dbCertificateRegistrationSchema>
export type CertificateEmailData = z.infer<typeof certificateEmailSchema>
export type ServerActionResult = z.infer<typeof serverActionResultSchema>

// Form validation helper
export function validateCertificateForm(data: unknown): {
  success: boolean
  data?: CertificateRegistrationForm
  fieldErrors?: Record<string, string[]>
  error?: string
} {
  try {
    const result = certificateRegistrationSchema.safeParse(data)
    
    if (result.success) {
      return {
        success: true,
        data: result.data,
      }
    }
    
    const fieldErrors: Record<string, string[]> = {}
    result.error.issues.forEach((issue) => {
      const field = issue.path[0] as string
      if (!fieldErrors[field]) {
        fieldErrors[field] = []
      }
      fieldErrors[field].push(issue.message)
    })
    
    return {
      success: false,
      fieldErrors,
      error: "Please fix the validation errors",
    }
  } catch (error) {
    return {
      success: false,
      error: "Invalid form data",
    }
  }
}

// Server validation helper
export function validateServerCertificateData(data: unknown): {
  success: boolean
  data?: ServerCertificateRegistration
  error?: string
} {
  try {
    const result = serverCertificateRegistrationSchema.safeParse(data)
    
    if (result.success) {
      return {
        success: true,
        data: result.data,
      }
    }
    
    return {
      success: false,
      error: result.error.issues.map(issue => issue.message).join(", "),
    }
  } catch (error) {
    return {
      success: false,
      error: "Invalid data format",
    }
  }
}

// Email validation helper
export function validateEmailData(data: unknown): {
  success: boolean
  data?: CertificateEmailData
  error?: string
} {
  try {
    const result = certificateEmailSchema.safeParse(data)
    
    if (result.success) {
      return {
        success: true,
        data: result.data,
      }
    }
    
    return {
      success: false,
      error: result.error.issues.map(issue => issue.message).join(", "),
    }
  } catch (error) {
    return {
      success: false,
      error: "Invalid email data",
    }
  }
}

// Form data extraction helper
export function extractFormData(formData: FormData): CertificateRegistrationForm {
  return {
    name: formData.get("name")?.toString() || "",
    email: formData.get("email")?.toString() || "",
    school: formData.get("school")?.toString() || "",
    district: formData.get("district")?.toString() || "",
  }
}

// Constants for error messages
export const VALIDATION_ERRORS = {
  UNAUTHORIZED: "You must be logged in to register for a certificate",
  INVALID_DATA: "Please check your form data and try again",
  REGISTRATION_FAILED: "Failed to register certificate. Please try again.",
  EMAIL_FAILED: "Registration saved but failed to send confirmation email",
} as const