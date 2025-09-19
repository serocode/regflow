"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Loader2, Mail, User, School, MapPin } from "lucide-react"

interface FormData {
  name: string
  email: string
  school: string
  district: string
}

export function RegistrationForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    school: "",
    district: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (error) setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.email.trim() || !formData.school.trim() || !formData.district.trim()) {
      setError("Please fill in all fields")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Registration failed")
      }

      setIsSubmitted(true)
    } catch  {
      setError("Failed to submit registration. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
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
                Your certificate has been generated and sent to your email address.
              </p>
              <div className="bg-muted p-4 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Mail className="w-4 h-4" />
                  Certificate Details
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
        <CardDescription>Please provide your details to generate your certificate</CardDescription>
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
              className="bg-input border-border focus:ring-ring"
              required
            />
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
              className="bg-input border-border focus:ring-ring"
              required
            />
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
              className="bg-input border-border focus:ring-ring"
              required
            />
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
              className="bg-input border-border focus:ring-ring"
              required
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Certificate...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                Send Certificate
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
