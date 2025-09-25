"use client"

import type React from "react"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Loader2, Mail, User, School, MapPin, AlertTriangle } from "lucide-react"
import { registerCertificate } from "@/actions/certificate"
import { type CertificateRegistrationForm } from "@/lib/validations/certificate"


export function RegistrationForm() {
  const [formData, setFormData] = useState<CertificateRegistrationForm>({
    name: "",
    email: "",
    school: "",
    district: "",
  })
const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [isPending, startTransition] = useTransition()

  const handleInputChange = (field: keyof CertificateRegistrationForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    
    if (error) setError("")
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    startTransition(async () => {
      try {
        const formDataObj = new FormData()
        formDataObj.append("name", formData.name)
        formDataObj.append("email", formData.email)
        formDataObj.append("school", formData.school)
        formDataObj.append("district", formData.district)

        const result = await registerCertificate(formDataObj)
        
        if (result.success) {
          setIsSubmitted(true)
          setError("")
          setFieldErrors({})
        } else {
          setError(result.error || "An unexpected error occurred")
          setFieldErrors(result.fieldErrors || {})
        }
      } catch (error) {
        console.error("Registration error:", error)
        setError("An unexpected error occurred. Please try again.")
        setFieldErrors({})
      }
    })
  }


   const resetForm = () => {
    setIsSubmitted(false)
    setFormData({
      name: "",
      email: "",
      school: "",
      district: "",
    })
    setError("")
    setFieldErrors({})
  }

  const getFieldError = (field: keyof CertificateRegistrationForm): string | undefined => {
    return fieldErrors[field]?.[0]
  }

  const hasFieldError = (field: keyof CertificateRegistrationForm): boolean => {
    return !!(fieldErrors[field] && fieldErrors[field].length > 0)
  }

  if (isSubmitted) {
    return (
      <Card className="bg-card border-border shadow-lg">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-card-foreground mb-2">Registration Successful!</h3>
              <p className="text-muted-foreground mb-4">
                Your certificate registration has been submitted and a confirmation email has been sent to your email address.
              </p>
              <div className="bg-muted p-4 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Mail className="w-4 h-4" />
                  Registration Details
                </div>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Name:</span> {formData.name}
                  </p>
                  <p>
                    <span className="font-medium">Email:</span> {formData.email}
                  </p>
                  <p>
                    <span className="font-medium">School:</span> {formData.school}
                  </p>
                  <p>
                    <span className="font-medium">District:</span> {formData.district}
                  </p>
                </div>
              </div>
              <Button 
                onClick={resetForm}
                variant="outline"
                className="mt-4"
              >
                Register Another Certificate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-xl text-card-foreground">Personal Information</CardTitle>
        <CardDescription>Please provide your details to register for your certificate</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-card-foreground flex items-center gap-2">
              <User className="w-4 h-4" />
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className={`bg-input border-border focus:ring-ring ${
                hasFieldError("name") ? "border-red-500 focus:border-red-500" : ""
              }`}
              disabled={isPending}
            />
            {hasFieldError("name") && (
              <p className="text-sm text-red-500">{getFieldError("name")}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-card-foreground flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              className={`bg-input border-border focus:ring-ring ${
                hasFieldError("email") ? "border-red-500 focus:border-red-500" : ""
              }`}
              disabled={isPending}
            />
            {hasFieldError("email") && (
              <p className="text-sm text-red-500">{getFieldError("email")}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="school" className="text-sm font-medium text-card-foreground flex items-center gap-2">
              <School className="w-4 h-4" />
              School Name
            </Label>
            <Input
              id="school"
              type="text"
              placeholder="Enter your school name"
              value={formData.school}
              onChange={(e) => handleInputChange("school", e.target.value)}
              className={`bg-input border-border focus:ring-ring ${
                hasFieldError("school") ? "border-red-500 focus:border-red-500" : ""
              }`}
              disabled={isPending}
            />
            {hasFieldError("school") && (
              <p className="text-sm text-red-500">{getFieldError("school")}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="district" className="text-sm font-medium text-card-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              District
            </Label>
            <Input
              id="district"
              type="text"
              placeholder="Enter your district"
              value={formData.district}
              onChange={(e) => handleInputChange("district", e.target.value)}
              className={`bg-input border-border focus:ring-ring ${
                hasFieldError("district") ? "border-red-500 focus:border-red-500" : ""
              }`}
              disabled={isPending}
            />
            {hasFieldError("district") && (
              <p className="text-sm text-red-500">{getFieldError("district")}</p>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting Registration...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                Register for Certificate
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}