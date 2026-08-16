import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import type { GeneralSettings } from "@/types/system-settings";

const generalSettingsSchema = z.object({
  organizationName: z.string().min(1, "Organization name is required"),
  contactEmail: z.string().email("Please enter a valid email address"),
  pointsToPesoRate: z.coerce
    .number()
    .int("Must be a whole number")
    .positive("Must be greater than 0"),
  timezone: z.string().min(1, "Timezone is required"),
});

type GeneralSettingsValues = z.infer<typeof generalSettingsSchema>;

interface GeneralSettingsFormProps {
  initial: GeneralSettings;
  onSave: (values: GeneralSettings) => Promise<void> | void;
}

export function GeneralSettingsForm({ initial, onSave }: GeneralSettingsFormProps) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const form = useForm<GeneralSettingsValues>({
    resolver: zodResolver(generalSettingsSchema) as any,
    defaultValues: initial,
  });

  useEffect(() => {
    form.reset(initial);
  }, [initial]);

  async function onSubmit(values: GeneralSettingsValues) {
    setStatus("saving");
    try {
      await onSave(values);
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="rounded-xl border bg-card p-6 space-y-5"
      >
        <div>
          <h2 className="text-base font-semibold text-foreground">General settings</h2>
          <p className="text-sm text-muted-foreground">
            Organization details used across the platform.
          </p>
        </div>

        <FormField
          control={form.control}
          name="organizationName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Organization name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="contactEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact email</FormLabel>
              <FormControl>
                <Input type="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="pointsToPesoRate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Points to peso rate</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="timezone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Timezone</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Asia/Manila" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" disabled={status === "saving"}>
            {status === "saving" ? "Saving..." : "Save changes"}
          </Button>
          {status === "saved" && <span className="text-sm text-emerald-600">Saved</span>}
          {status === "error" && <span className="text-sm text-destructive">Failed to save</span>}
        </div>
      </form>
    </Form>
  );
}