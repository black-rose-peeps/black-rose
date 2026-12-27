import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddGameGuild,
  useGameGuilds,
  useRemoveGameGuild,
  useReorderGameGuilds,
  useUpdateGame,
  useUpdateGameGuild,
} from "../hooks/useGames";
import type { GameGuild } from "../services/games.service";

interface GuildEditorGame {
  id: string;
  guild_template?: string | null;
  guild_platform?: string | null;
  short_tag?: string | null;
  guild_card_image?: string | null;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function GuildRow({
  guild,
  onToggle,
  onRemove,
}: {
  guild: GameGuild;
  onToggle: (guild: GameGuild) => void;
  onRemove: (guild: GameGuild) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: guild.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 rounded-md border border-white/10 bg-white/5 px-3 py-2 ${
        isDragging ? "relative z-10 opacity-70" : ""
      }`}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
        aria-label={`Drag to reorder ${guild.name}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm ${guild.is_active ? "" : "text-muted-foreground"}`}>
          {guild.name}
          {!guild.is_active && " (Hidden)"}
        </p>
        <p className="truncate text-xs text-muted-foreground">Applies as: {guild.apply_name}</p>
      </div>

      <div className="flex items-center gap-2">
        <Switch
          checked={guild.is_active}
          onCheckedChange={() => onToggle(guild)}
          aria-label={`Show ${guild.name}`}
        />
        <span className="text-xs text-muted-foreground">Active</span>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
        onClick={() => onRemove(guild)}
        aria-label={`Delete ${guild.name}`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </li>
  );
}

export function GameGuildsEditor({ game }: { game: GuildEditorGame }) {
  const { data: guilds, isLoading, isError } = useGameGuilds(game.id);
  const addGuild = useAddGameGuild();
  const updateGuild = useUpdateGameGuild();
  const removeGuild = useRemoveGameGuild();
  const reorderGuilds = useReorderGameGuilds();
  const updateGame = useUpdateGame();

  const [items, setItems] = useState<GameGuild[]>([]);
  useEffect(() => {
    setItems(guilds ?? []);
  }, [guilds]);

  const [name, setName] = useState("");
  const [applyName, setApplyName] = useState("");

  const [template, setTemplate] = useState(game.guild_template ?? "");
  const [platform, setPlatform] = useState(game.guild_platform ?? "");
  const [shortTag, setShortTag] = useState(game.short_tag ?? "");
  const [cardImage, setCardImage] = useState(game.guild_card_image ?? "");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const next = arrayMove(items, oldIndex, newIndex);
    setItems(next);
    reorderGuilds.mutate(
      { gameId: game.id, orderedIds: next.map((item) => item.id) },
      {
        onError: (error) => {
          toast.error(errorMessage(error));
          setItems(guilds ?? []);
        },
      },
    );
  }

  function handleAdd() {
    const cleanName = name.trim();
    if (!cleanName) return;
    addGuild.mutate(
      { gameId: game.id, name: cleanName, applyName: applyName.trim() || cleanName },
      {
        onSuccess: () => {
          setName("");
          setApplyName("");
          toast.success(`Guild "${cleanName}" added`);
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  }

  function handleToggle(guild: GameGuild) {
    updateGuild.mutate(
      { gameId: game.id, guildId: guild.id, input: { is_active: !guild.is_active } },
      { onError: (error) => toast.error(errorMessage(error)) },
    );
  }

  function handleRemove(guild: GameGuild) {
    if (!window.confirm(`Delete the guild "${guild.name}"?`)) return;
    removeGuild.mutate(
      { gameId: game.id, guildId: guild.id },
      {
        onSuccess: () => toast.success("Guild deleted"),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  }

  function handleSaveSettings() {
    const cleanTemplate = template.trim();
    if (cleanTemplate && !cleanTemplate.includes("{guild}")) {
      toast.error("The template must include {guild}.");
      return;
    }
    updateGame.mutate(
      {
        id: game.id,
        input: {
          guild_template: cleanTemplate || null,
          guild_platform: platform.trim() || null,
          short_tag: shortTag.trim() || null,
          guild_card_image: cardImage.trim() || null,
        },
      },
      {
        onSuccess: () => toast.success("Guild settings saved"),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <Label>Guilds ({items.length})</Label>
          <p className="text-xs text-muted-foreground">
            Drag to reorder. The game shows on the community Game Guilds page only while it has at
            least one active guild. Changes in this list save immediately.
          </p>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">Loading guilds…</p>}
        {isError && <p className="text-sm text-destructive">Unable to load guilds.</p>}
        {!isLoading && !isError && items.length === 0 && (
          <p className="text-sm text-muted-foreground">No guilds yet. Add one below.</p>
        )}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={items.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-2">
              {items.map((guild) => (
                <GuildRow
                  key={guild.id}
                  guild={guild}
                  onToggle={handleToggle}
                  onRemove={handleRemove}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>

        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Guild name, e.g. Noir"
            maxLength={100}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
          />
          <Input
            value={applyName}
            onChange={(e) => setApplyName(e.target.value)}
            placeholder="Apply name, e.g. BLKRose-Noir"
            maxLength={100}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            onClick={handleAdd}
            disabled={addGuild.isPending || !name.trim()}
            aria-label="Add guild"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Apply name is what members write in "Applying for:". Blank = same as the guild name.
        </p>
      </div>

      <div className="space-y-4 border-t border-white/10 pt-6">
        <Label className="text-base">Guild page settings</Label>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="guild-short-tag">Short tag</Label>
            <Input
              id="guild-short-tag"
              value={shortTag}
              onChange={(e) => setShortTag(e.target.value)}
              placeholder="WoW"
              maxLength={30}
            />
            <p className="text-xs text-muted-foreground">
              Badge on the card. Blank = display name.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="guild-platform">Platform</Label>
            <Input
              id="guild-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="PC · PS5 · Mobile"
              maxLength={100}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="guild-card-image">Guild card image</Label>
          <Input
            id="guild-card-image"
            value={cardImage}
            onChange={(e) => setCardImage(e.target.value)}
            placeholder="/warcraft-header.jpg or https://…"
          />
          <p className="text-xs text-muted-foreground">
            Image path or URL. Blank = the Tournament Header Image.
          </p>
          {cardImage.trim() && (
            <img
              src={cardImage.trim()}
              alt="Guild card preview"
              className="h-28 w-full max-w-sm rounded-md border border-border object-cover"
            />
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="guild-template">Application template</Label>
          <Textarea
            id="guild-template"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            rows={9}
            maxLength={2000}
            className="font-mono"
            placeholder={"IGN:\nClass:\nNationality:\nApplying for: {guild}"}
          />
          <p className="text-xs text-muted-foreground">
            One template for all guilds of this game. <code>{"{guild}"}</code> is replaced with the
            guild's apply name. Blank = default template.
          </p>
        </div>

        <Button type="button" onClick={handleSaveSettings} disabled={updateGame.isPending}>
          {updateGame.isPending ? "Saving…" : "Save guild settings"}
        </Button>
      </div>
    </div>
  );
}
