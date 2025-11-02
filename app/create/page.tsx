"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Upload, X, Sparkles, Check } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function CreateTemplatePage() {
  const router = useRouter()
  const [templateName, setTemplateName] = useState("")
  const [templateDescription, setTemplateDescription] = useState("")
  const [uploadedImages, setUploadedImages] = useState<Array<{ id: string; url: string; name: string }>>([])
  const [previewImageId, setPreviewImageId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const newImage = {
          id: Math.random().toString(36).substr(2, 9),
          url: event.target?.result as string,
          name: file.name,
        }
        setUploadedImages((prev) => [...prev, newImage])
        if (!previewImageId) {
          setPreviewImageId(newImage.id)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (id: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== id))
    if (previewImageId === id) {
      const remaining = uploadedImages.filter((img) => img.id !== id)
      setPreviewImageId(remaining.length > 0 ? remaining[0].id : null)
    }
  }

  const handleCreateTemplate = async () => {
    setIsCreating(true)
    const supabase = createClient()

    try {
      const previewImage = uploadedImages.find((img) => img.id === previewImageId)

      // Create template
      const { data: template, error: templateError } = await supabase
        .from("templates")
        .insert({
          name: templateName,
          description: templateDescription,
          is_public: true,
          preview_image_url: previewImage?.url || uploadedImages[0]?.url,
        })
        .select()
        .single()

      if (templateError) throw templateError

      // Insert template items
      const itemsToInsert = uploadedImages.map((img) => ({
        template_id: template.id,
        image_url: img.url,
        name: img.name,
      }))

      const { error: itemsError } = await supabase.from("template_items").insert(itemsToInsert)

      if (itemsError) throw itemsError

      // Navigate to editor
      router.push(`/editor/${template.id}`)
    } catch (error) {
      console.error("[v0] Error creating template:", error)
      alert("Ошибка при создании шаблона. Попробуйте еще раз.")
    } finally {
      setIsCreating(false)
    }
  }

  const isFormValid = templateName.trim() !== "" && uploadedImages.length > 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Создать шаблон</h1>
            </div>
          </div>
          <Button onClick={handleCreateTemplate} disabled={!isFormValid || isCreating}>
            {isCreating ? "Создание..." : "Создать и перейти к редактору"}
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Template Info Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Информация о шаблоне</CardTitle>
            <CardDescription>Добавьте название и описание для вашего тир-листа</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="template-name">Название шаблона</Label>
              <Input
                id="template-name"
                placeholder="Например: Лучшие фильмы 2024"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-description">Описание</Label>
              <Textarea
                id="template-description"
                placeholder="Краткое описание вашего тир-листа"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Image Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>Загрузка изображений</CardTitle>
            <CardDescription>
              Добавьте изображения, которые будут использоваться в тир-листе (минимум 1)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Upload Button */}
            <div className="mb-6">
              <Label
                htmlFor="image-upload"
                className="flex items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary hover:bg-accent/50 transition-colors"
              >
                <div className="text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Нажмите для загрузки или перетащите файлы</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF до 10MB</p>
                </div>
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </Label>
            </div>

            {/* Uploaded Images Grid */}
            {uploadedImages.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium text-foreground">Загружено изображений: {uploadedImages.length}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setUploadedImages([])
                      setPreviewImageId(null)
                    }}
                    className="text-destructive hover:text-destructive"
                  >
                    Удалить все
                  </Button>
                </div>

                <div className="mb-4 p-4 bg-accent/30 rounded-lg border border-border">
                  <p className="text-sm font-medium text-foreground mb-2">
                    Превью шаблона (нажмите на изображение чтобы выбрать)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Это изображение будет отображаться как превью вашего шаблона
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {uploadedImages.map((image) => (
                    <div key={image.id} className="relative group">
                      <button
                        onClick={() => setPreviewImageId(image.id)}
                        className={`w-full aspect-square rounded-lg overflow-hidden bg-muted border-2 transition-all ${
                          previewImageId === image.id
                            ? "border-primary ring-2 ring-primary ring-offset-2"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <img
                          src={image.url || "/placeholder.svg"}
                          alt={image.name}
                          className="w-full h-full object-cover"
                        />
                        {previewImageId === image.id && (
                          <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            Превью
                          </div>
                        )}
                      </button>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(image.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1 truncate">{image.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {uploadedImages.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Пока не загружено ни одного изображения</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full bg-transparent">
              Отмена
            </Button>
          </Link>
          <Button onClick={handleCreateTemplate} disabled={!isFormValid || isCreating} className="flex-1">
            {isCreating ? "Создание..." : "Создать шаблон"}
          </Button>
        </div>
      </div>
    </div>
  )
}
