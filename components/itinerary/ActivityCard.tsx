"use client";

import { useState } from "react";
import {
  Camera,
  MoreVertical,
  Utensils,
  Train,
  Bed,
  Star,
  ShoppingBag,
  MapPin,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n";
import type { Activity } from "@/lib/schemas";
import { formatCurrency } from "@/lib/utils";

const TYPE_ICON: Record<Activity["type"], typeof Camera> = {
  sight: Camera,
  meal: Utensils,
  transport: Train,
  rest: Bed,
  experience: Star,
  shopping: ShoppingBag,
};

interface Props {
  activity: Activity;
  onReplace: (instruction?: string) => void;
  onEditTime: (start: string, end: string) => void;
  onDelete: () => void;
  onViewMap: () => void;
  loading?: boolean;
}

export function ActivityCard({
  activity,
  onReplace,
  onEditTime,
  onDelete,
  onViewMap,
  loading,
}: Props) {
  const Icon = TYPE_ICON[activity.type];
  const [editTimeOpen, setEditTimeOpen] = useState(false);
  const [start, setStart] = useState(activity.startTime);
  const [end, setEnd] = useState(activity.endTime);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [replaceText, setReplaceText] = useState("");

  return (
    <article className="flex gap-3 rounded-md border bg-card p-4 shadow-sm">
      <div className="flex flex-col items-center gap-1 pt-1 text-xs text-muted-foreground">
        <span className="font-mono">{activity.startTime}</span>
        <span className="h-full w-px bg-border" aria-hidden />
        <span className="font-mono">{activity.endTime}</span>
      </div>

      <div className="flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <span
              className="rounded-md bg-secondary p-1.5 text-secondary-foreground"
              aria-hidden
            >
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-medium leading-tight">{activity.title}</h3>
              <p className="text-sm text-muted-foreground">
                {activity.location.name}
                {activity.location.address ? ` · ${activity.location.address}` : ""}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Actions for ${activity.title}`}
                disabled={loading}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setReplaceOpen(true)}>
                {t("trip.replace")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setEditTimeOpen(true)}>
                {t("trip.editTime")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onViewMap}>
                {t("trip.viewMap")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onDelete}>
                {t("trip.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="text-sm">{activity.description}</p>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">
            {formatCurrency(activity.estimatedCost.amount, activity.estimatedCost.currency)}
          </Badge>
          {activity.bookingRequired ? (
            <Badge variant="secondary">
              <Lock className="mr-1 h-3 w-3" />
              Booking required
            </Badge>
          ) : null}
          {(activity.dietaryFlags ?? []).map((d) => (
            <Badge key={d} variant="secondary">
              {d.replace("_", " ")}
            </Badge>
          ))}
          {!activity.location.placeId ? (
            <Badge variant="warning">
              <MapPin className="mr-1 h-3 w-3" />
              Unverified
            </Badge>
          ) : null}
        </div>

        {activity.notes ? (
          <p className="text-xs italic text-muted-foreground">{activity.notes}</p>
        ) : null}
      </div>

      <Dialog open={editTimeOpen} onOpenChange={setEditTimeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit time</DialogTitle>
            <DialogDescription>Adjust the time block for this activity.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="start">Start</Label>
              <Input id="start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="end">End</Label>
              <Input id="end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditTimeOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                onEditTime(start, end);
                setEditTimeOpen(false);
              }}
              disabled={!start || !end || start >= end}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={replaceOpen} onOpenChange={setReplaceOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace activity</DialogTitle>
            <DialogDescription>
              Optionally tell us what you'd prefer instead.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            placeholder="e.g., 'something outdoors'"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setReplaceOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                onReplace(replaceText.trim() || undefined);
                setReplaceOpen(false);
              }}
            >
              Replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
