import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Sparkles, Eye } from "lucide-react"
import { createClient } from "@/lib/supabase/server"

export default async function CommunityPage() {
  const supabase = await createClient()

  // Fetch all public tier lists with their template info and rank data
  const { data: tierLists, error } = await supabase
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
      tier_list_items (
        id,
        rank_key
      )
    `,
    )
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(50)

  if (error) {
    console.error("[v0] Error fetching tier lists:", error)
  }

  // Format the data for display
  const formattedTierLists =
    tierLists?.map((list) => {
      const rankCounts = {
        S: 0,
        A: 0,
        B: 0,
        C: 0,
        D: 0,
        F: 0,
      }

      list.tier_list_items?.forEach((item: { rank_key: string }) => {
        if (item.rank_key && item.rank_key in rankCounts) {
          rankCounts[item.rank_key as keyof typeof rankCounts]++
        }
      })

      return {
        id: list.id,
        name: list.name,
        templateName: list.templates?.name || "Unknown Template",
        templateDescription: list.templates?.description || "",
        createdAt: new Date(list.created_at).toLocaleDateString("ru-RU"),
        totalItems: list.tier_list_items?.length || 0,
        rankCounts,
      }
    }) || []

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
              <h1 className="text-2xl font-bold text-foreground">Сообщество</h1>
            </div>
          </div>
          <Link href="/create">
            <Button>Создать свой</Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Тир-листы сообщества</h2>
          <p className="text-muted-foreground">Посмотрите, как другие пользователи ранжируют свои элементы</p>
        </div>

        {/* Tier Lists Grid */}
        {formattedTierLists.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {formattedTierLists.map((tierList) => (
              <Link key={tierList.id} href={`/community/${tierList.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer group h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1 text-card-foreground group-hover:text-primary transition-colors">
                          {tierList.name}
                        </CardTitle>
                        <CardDescription className="text-sm">На основе: {tierList.templateName}</CardDescription>
                      </div>
                      <Eye className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Rank Distribution */}
                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground mb-2">Распределение по рангам:</p>
                      <div className="flex gap-1">
                        {Object.entries(tierList.rankCounts).map(([rank, count]) => {
                          const colors = {
                            S: "bg-red-500",
                            A: "bg-orange-500",
                            B: "bg-yellow-500",
                            C: "bg-green-500",
                            D: "bg-blue-500",
                            F: "bg-purple-500",
                          }
                          return (
                            <div key={rank} className="flex-1 text-center">
                              <div
                                className={`${colors[rank as keyof typeof colors]} text-white text-xs font-bold py-1 rounded-t`}
                              >
                                {rank}
                              </div>
                              <div className="bg-muted text-xs py-1 rounded-b">{count}</div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                      <span>{tierList.totalItems} элементов</span>
                      <span>{tierList.createdAt}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="p-12">
            <div className="text-center">
              <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">Пока нет тир-листов</h3>
              <p className="text-muted-foreground mb-6">Станьте первым, кто создаст и поделится своим тир-листом!</p>
              <Link href="/create">
                <Button>Создать первый тир-лист</Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
