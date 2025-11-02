"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Download, Share2, Sparkles, Edit2, Check, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"

type TierRank = "S" | "A" | "B" | "C" | "D" | "F" | "unranked"

interface ImageItem {
  id: string
  url: string
  name: string
  rank: TierRank
}

interface Template {
  id: string
  name: string
  description: string
}

interface TierConfig {
  key: TierRank
  name: string
  color: string
}

const DEFAULT_TIERS: TierConfig[] = [
  { key: "S", name: "S", color: "bg-red-500" },
  { key: "A", name: "A", color: "bg-orange-500" },
  { key: "B", name: "B", color: "bg-yellow-500" },
  { key: "C", name: "C", color: "bg-green-500" },
  { key: "D", name: "D", color: "bg-blue-500" },
  { key: "F", name: "F", color: "bg-purple-500" },
]

export default function EditorPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [template, setTemplate] = useState<Template | null>(null)
  const [items, setItems] = useState<ImageItem[]>([])
  const [selectedItem, setSelectedItem] = useState<ImageItem | null>(null)
  const [animatingItemId, setAnimatingItemId] = useState<string | null>(null)
  const [tiers, setTiers] = useState<TierConfig[]>(DEFAULT_TIERS)
  const [editingTier, setEditingTier] = useState<TierRank | null>(null)
  const [editValue, setEditValue] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const clickSoundRef = useRef<HTMLAudioElement | null>(null)
  const selectSoundRef = useRef<HTMLAudioElement | null>(null)
  const successSoundRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    clickSoundRef.current = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDhkj4KFV+16+qnVRQLRp/g8r5sIQUrgs/y2Ik2CBhkuezooVARDEyl4fG5ZRwFNo3V7859KQUofsz",
    )
    selectSoundRef.current = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDhkj4KFV+16+qnVRQLRp/g8r5sIQUrgs/y2Ik2CBhkuezooVARDEyl4fG5ZRwFNo3V7859KQUofsz",
    )
    successSoundRef.current = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDhkj4KFV+16+qnVRQLRp/g8r5sIQUrgs/y2Ik2CBhkuezooVARDEyl4fG5ZRwFNo3V7859KQUofsz",
    )
  }, [])

  useEffect(() => {
    loadTemplate()
  }, [params.id])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedItem) {
        setSelectedItem(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedItem])

  const loadTemplate = async () => {
    const supabase = createClient()

    const { data: templateData, error: templateError } = await supabase
      .from("templates")
      .select("id, name, description")
      .eq("id", params.id)
      .single()

    if (templateError) {
      console.error("[v0] Error loading template:", templateError)
      return
    }

    setTemplate(templateData)

    const { data: itemsData, error: itemsError } = await supabase
      .from("template_items")
      .select("id, image_url, name")
      .eq("template_id", params.id)

    if (itemsError) {
      console.error("[v0] Error loading items:", itemsError)
      return
    }

    setItems(
      itemsData.map((item) => ({
        id: item.id,
        url: item.image_url,
        name: item.name || "",
        rank: "unranked" as TierRank,
      })),
    )
  }

  const handleItemClick = (item: ImageItem) => {
    console.log("[v0] Item clicked:", item)
    clickSoundRef.current?.play().catch(() => {})
    setSelectedItem(item)
  }

  const assignRank = (rank: TierRank) => {
    if (!selectedItem) return
    console.log("[v0] Assigning rank:", rank, "to item:", selectedItem.id)

    selectSoundRef.current?.play().catch(() => {})
    setAnimatingItemId(selectedItem.id)

    setTimeout(() => {
      setItems((prev) => prev.map((item) => (item.id === selectedItem.id ? { ...item, rank } : item)))
      successSoundRef.current?.play().catch(() => {})
      setAnimatingItemId(null)
      setSelectedItem(null)
    }, 600)
  }

  const getItemsByRank = (rank: TierRank) => {
    return items.filter((item) => item.rank === rank)
  }

  const startEditingTier = (tierKey: TierRank) => {
    const tier = tiers.find((t) => t.key === tierKey)
    if (tier) {
      setEditingTier(tierKey)
      setEditValue(tier.name)
    }
  }

  const saveTierName = () => {
    if (editingTier && editValue.trim()) {
      setTiers((prev) => prev.map((t) => (t.key === editingTier ? { ...t, name: editValue.trim() } : t)))
    }
    setEditingTier(null)
    setEditValue("")
  }

  const cancelEditingTier = () => {
    setEditingTier(null)
    setEditValue("")
  }

  const handleSave = async () => {
    setIsSaving(true)
    const supabase = createClient()

    try {
      // Create tier list
      const { data: tierList, error: tierListError } = await supabase
        .from("tier_lists")
        .insert({
          template_id: params.id,
          name: `${template?.name} - ${new Date().toLocaleDateString()}`,
          is_public: true,
        })
        .select()
        .single()

      if (tierListError) throw tierListError

      // Save custom tier names
      const tierRanksToInsert = tiers.map((tier, index) => ({
        tier_list_id: tierList.id,
        rank_key: tier.key,
        rank_name: tier.name,
        rank_color: tier.color,
        rank_order: index,
      }))

      const { error: ranksError } = await supabase.from("tier_ranks").insert(tierRanksToInsert)

      if (ranksError) throw ranksError

      // Save tier list items
      const itemsToInsert = items
        .filter((item) => item.rank !== "unranked")
        .map((item, index) => ({
          tier_list_id: tierList.id,
          template_item_id: item.id,
          rank_key: item.rank,
          position: index,
        }))

      if (itemsToInsert.length > 0) {
        const { error: itemsError } = await supabase.from("tier_list_items").insert(itemsToInsert)

        if (itemsError) throw itemsError
      }

      toast({
        title: "Тир-лист сохранен!",
        description: "Ваш тир-лист успешно сохранен и доступен в сообществе",
      })
    } catch (error) {
      console.error("[v0] Error saving tier list:", error)
      toast({
        title: "Ошибка",
        description: "Не удалось сохранить тир-лист",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Загрузка...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">{template.name}</h1>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/community">
              <Button variant="outline" size="sm" className="bg-transparent">
                <Share2 className="h-4 w-4 mr-2" />
                Сообщество
              </Button>
            </Link>
            <Button size="sm" onClick={handleSave} disabled={isSaving}>
              <Download className="h-4 w-4 mr-2" />
              {isSaving ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="space-y-2 mb-8">
          {tiers.map((tier) => (
            <div key={tier.key} className="flex gap-2">
              <div className="relative">
                {editingTier === tier.key ? (
                  <div className="w-20 h-24 rounded-lg bg-card border-2 border-primary flex flex-col items-center justify-center gap-1 p-1">
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="h-8 text-center text-sm p-0"
                      maxLength={3}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveTierName()
                        if (e.key === "Escape") cancelEditingTier()
                      }}
                    />
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={saveTierName}>
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={cancelEditingTier}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => startEditingTier(tier.key)}
                    className={`w-20 h-24 rounded-lg flex flex-col items-center justify-center text-white font-bold text-2xl transition-all ${tier.color} group`}
                  >
                    <span>{tier.name}</span>
                    <Edit2 className="h-3 w-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                )}
              </div>

              <div className="flex-1 min-h-24 bg-card border-2 border-border rounded-lg p-2">
                <div className="flex flex-wrap gap-2">
                  {getItemsByRank(tier.key).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item)}
                      className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all hover:scale-105 hover:border-primary relative group ${
                        animatingItemId === item.id ? "animate-in zoom-in-50 duration-300" : ""
                      }`}
                    >
                      <img
                        src={item.url || "/placeholder.svg"}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-xs font-medium">Изменить</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Unranked Items */}
        <div className="bg-card border-2 border-border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4 text-foreground">
            Неранжированные элементы ({getItemsByRank("unranked").length})
          </h3>
          <div className="flex flex-wrap gap-3">
            {getItemsByRank("unranked").map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="w-24 h-24 rounded-lg overflow-hidden border-2 border-border transition-all hover:scale-105 hover:border-primary relative group"
              >
                <img src={item.url || "/placeholder.svg"} alt={item.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-sm font-medium">Выбрать ранг</span>
                </div>
              </button>
            ))}
          </div>
          {getItemsByRank("unranked").length === 0 && (
            <p className="text-center text-muted-foreground py-8">Все элементы ранжированы! Отличная работа!</p>
          )}
        </div>

        <Card className="mt-8 p-6 bg-muted/50">
          <h3 className="font-semibold mb-2 text-foreground">Как использовать:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
            <li>Нажмите на элемент, чтобы открыть меню выбора ранга</li>
            <li>Выберите ранг (S, A, B, C, D, F) в полноэкранном меню</li>
            <li>Элемент переместится в соответствующий ряд с анимацией</li>
            <li>Нажмите на букву ранга, чтобы изменить его название</li>
            <li>Сохраните свой тир-лист, когда закончите</li>
          </ol>
        </Card>
      </div>

      {/* Fullscreen rank selection menu */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg animate-in fade-in-0 duration-300"
          onClick={() => setSelectedItem(null)}
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-white rounded-full animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${3 + Math.random() * 4}s`,
                  opacity: Math.random() * 0.5 + 0.2,
                }}
              />
            ))}
          </div>

          <div className="h-full w-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="min-h-full flex flex-col items-center justify-center p-4 md:p-8">
              {/* Close button */}
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-10"
              >
                <X className="w-5 h-5 text-white" />
              </button>

              <h2 className="text-2xl md:text-4xl font-bold text-white mb-6 animate-in fade-in-50 slide-in-from-top-4 duration-500 text-center">
                Выберите ранг
              </h2>

              <div className="relative flex flex-col items-center gap-4 p-4 md:p-6 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl border-2 border-white/20 mb-6 animate-in fade-in-50 zoom-in-95 duration-500 shadow-[0_0_50px_rgba(255,255,255,0.1)]">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-yellow-500 rounded-xl blur-xl opacity-50 animate-pulse" />
                  <img
                    src={selectedItem.url || "/placeholder.svg"}
                    alt={selectedItem.name}
                    className="relative w-32 h-32 md:w-40 md:h-40 object-cover rounded-xl border-4 border-white/30 shadow-2xl"
                  />
                </div>
                <p className="font-bold text-lg md:text-xl text-white text-center">{selectedItem.name}</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 w-full max-w-4xl mb-4">
                {tiers
                  .filter((tier) => tier.key !== "unranked")
                  .map((tier, index) => {
                    const isCurrentRank = selectedItem.rank === tier.key

                    return (
                      <button
                        key={tier.key}
                        onClick={() => assignRank(tier.key)}
                        className={`relative h-28 md:h-32 rounded-xl transition-all hover:scale-105 active:scale-95 border-4 shadow-2xl hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] animate-in fade-in-0 zoom-in-95 duration-500 overflow-hidden ${tier.color}`}
                        style={{
                          animationDelay: `${index * 80}ms`,
                          borderColor: isCurrentRank ? "#fff" : "transparent",
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer" />

                        <div className="flex flex-col items-center justify-center h-full gap-2 text-white relative z-10">
                          <span className="text-4xl md:text-5xl font-black drop-shadow-2xl">{tier.name}</span>
                          <span className="text-xs md:text-sm font-bold opacity-90">
                            {tier.key === "S" && "Лучший"}
                            {tier.key === "A" && "Отличный"}
                            {tier.key === "B" && "Хороший"}
                            {tier.key === "C" && "Средний"}
                            {tier.key === "D" && "Плохой"}
                            {tier.key === "F" && "Худший"}
                          </span>
                          {isCurrentRank && (
                            <span className="absolute top-2 right-2 text-xs bg-white/30 px-2 py-0.5 rounded-full backdrop-blur-sm">
                              Текущий
                            </span>
                          )}
                        </div>
                      </button>
                    )
                  })}
              </div>

              {selectedItem.rank !== "unranked" && (
                <button
                  onClick={() => assignRank("unranked")}
                  className="w-full max-w-md h-12 rounded-lg bg-white/10 hover:bg-white/20 border-2 border-white/30 text-white text-base font-semibold transition-all hover:scale-105 animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
                  style={{ animationDelay: "480ms" }}
                >
                  Убрать из ранга
                </button>
              )}

              {/* ESC hint */}
              <p
                className="text-white/50 mt-4 text-xs md:text-sm animate-in fade-in-0 duration-700 text-center"
                style={{ animationDelay: "600ms" }}
              >
                Нажмите ESC или кликните вне меню чтобы закрыть
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
