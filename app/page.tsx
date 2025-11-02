import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/server"

export default async function HomePage() {
  const supabase = await createClient()

  const { data: templates, error } = await supabase
    .from("templates")
    .select(`
      id,
      name,
      description,
      preview_image_url,
      template_items (count)
    `)
    .eq("is_public", true)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error fetching templates:", error)
  }

  const formattedTemplates =
    templates?.map((template) => ({
      id: template.id,
      name: template.name,
      description: template.description || "",
      previewImageUrl: template.preview_image_url,
      imageCount: template.template_items?.[0]?.count || 0,
    })) || []

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">TierList Maker</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/community">
              <Button variant="outline" className="bg-transparent">
                Сообщество
              </Button>
            </Link>
            <Link href="/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Создать шаблон
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-5xl font-bold mb-4 text-balance text-foreground">Создавайте свои тир-листы</h2>
        <p className="text-xl text-muted-foreground mb-8 text-balance max-w-2xl mx-auto">
          Создавайте шаблоны с вашими картинками и делитесь ими с друзьями. Ранжируйте что угодно от S до F ранга.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/create">
            <Button size="lg" className="text-lg">
              Начать создание
            </Button>
          </Link>
          <Link href="/community">
            <Button size="lg" variant="outline" className="text-lg bg-transparent">
              Посмотреть примеры
            </Button>
          </Link>
        </div>
      </section>

      {/* Templates Gallery */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-3xl font-bold text-foreground mb-2">Популярные шаблоны</h3>
            <p className="text-muted-foreground">Выберите шаблон и создайте свой тир-лист</p>
          </div>
        </div>

        {formattedTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {formattedTemplates.map((template) => (
              <Link key={template.id} href={`/editor/${template.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                  <CardHeader className="p-0">
                    <div className="relative overflow-hidden rounded-t-lg aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      {template.previewImageUrl ? (
                        <img
                          src={template.previewImageUrl || "/placeholder.svg"}
                          alt={template.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Sparkles className="h-16 w-16 text-primary/40" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <CardTitle className="mb-2 text-card-foreground">{template.name}</CardTitle>
                    <CardDescription className="mb-4">{template.description}</CardDescription>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{template.imageCount} элементов</span>
                      <Button variant="ghost" size="sm" className="group-hover:text-primary">
                        Использовать →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Пока нет доступных шаблонов. Создайте первый!</p>
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Plus className="h-6 w-6 text-primary" />
            </div>
            <h4 className="text-xl font-semibold mb-2 text-foreground">Создавайте шаблоны</h4>
            <p className="text-muted-foreground">Загружайте свои картинки и создавайте уникальные шаблоны</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h4 className="text-xl font-semibold mb-2 text-foreground">Интерактивное ранжирование</h4>
            <p className="text-muted-foreground">Кликайте на элементы и выбирайте ранг от S до F</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
            </div>
            <h4 className="text-xl font-semibold mb-2 text-foreground">Делитесь с друзьями</h4>
            <p className="text-muted-foreground">Сохраняйте и делитесь своими тир-листами</p>
          </div>
        </div>
      </section>
    </div>
  )
}
