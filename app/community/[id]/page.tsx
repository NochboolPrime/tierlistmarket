import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Sparkles, Calendar } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"

export default async function TierListViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch tier list with all related data
  const { data: tierList, error } = await supabase
    .from("tier_lists")
    .select(
      `
      id,
      name,
      created_at,
      templates (
        id,
        name,
        description
      ),
      tier_ranks (
        rank_key,
        rank_name,
        rank_color,
        rank_order
      ),
      tier_list_items (
        id,
        rank_key,
        template_items (
          id,
          image_url,
          name
        )
      )
    `,
    )
    .eq("id", id)
    .single()

  if (error || !tierList) {
    notFound()
  }

  // Organize items by rank
  const itemsByRank: Record<string, Array<{ id: string; url: string; name: string }>> = {}

  tierList.tier_list_items?.forEach((item: any) => {
    const rankKey = item.rank_key || "unranked"
    if (!itemsByRank[rankKey]) {
      itemsByRank[rankKey] = []
    }
    if (item.template_items) {
      itemsByRank[rankKey].push({
        id: item.template_items.id,
        url: item.template_items.image_url,
        name: item.template_items.name || "",
      })
    }
  })

  // Sort tiers by rank_order
  const sortedTiers = (tierList.tier_ranks || []).sort((a: any, b: any) => (a.rank_order || 0) - (b.rank_order || 0))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/community">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">{tierList.name}</h1>
                <p className="text-sm text-muted-foreground">{tierList.templates?.name || "Unknown Template"}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{new Date(tierList.created_at).toLocaleDateString("ru-RU")}</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Template Info */}
        {tierList.templates?.description && (
          <Card className="mb-6 p-4 bg-muted/50">
            <p className="text-sm text-muted-foreground">{tierList.templates.description}</p>
          </Card>
        )}

        {/* Tier List Display */}
        <div className="space-y-2 mb-8">
          {sortedTiers.map((tier: any) => {
            const items = itemsByRank[tier.rank_key] || []
            return (
              <div key={tier.rank_key} className="flex gap-2">
                {/* Tier Label */}
                <div
                  className={`w-20 h-24 rounded-lg flex items-center justify-center text-white font-bold text-3xl ${tier.rank_color}`}
                >
                  {tier.rank_name}
                </div>

                {/* Tier Items Container */}
                <div className="flex-1 min-h-24 bg-card border-2 border-border rounded-lg p-2">
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="w-20 h-20 rounded-lg overflow-hidden border-2 border-transparent"
                        title={item.name}
                      >
                        <img
                          src={item.url || "/placeholder.svg"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Link href={`/editor/${tierList.templates?.id}`}>
            <Button size="lg">Создать свой вариант</Button>
          </Link>
          <Link href="/community">
            <Button size="lg" variant="outline" className="bg-transparent">
              Посмотреть другие
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
