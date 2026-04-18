"use client";

import type { ComponentType, ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  Check,
  CircleDollarSign,
  Layers3,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type BillingInterval = "monthly" | "yearly" | "lifetime";
type PlanStatus = "active" | "draft" | "archived";

type PlanLimit = {
  id: string;
  label: string;
  value: string;
};

type PlanRecord = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: string;
  currency: string;
  billingInterval: BillingInterval;
  status: PlanStatus;
  trialDays: string;
  ctaLabel: string;
  isFeatured: boolean;
  features: string[];
  limits: PlanLimit[];
};

const seedPlans: PlanRecord[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For solo users validating demand.",
    description: "Entry plan for lightweight research, saved notes, and basic AI workflows.",
    price: "19",
    currency: "USD",
    billingInterval: "monthly",
    status: "active",
    trialDays: "14",
    ctaLabel: "Start Starter",
    isFeatured: false,
    features: [
      "Unlimited note captures",
      "10 AI summaries per day",
      "Chrome extension sync",
      "Email support",
    ],
    limits: [
      { id: "starter-seats", label: "Seats", value: "1" },
      { id: "starter-workspaces", label: "Workspaces", value: "1" },
      { id: "starter-storage", label: "Storage", value: "5 GB" },
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For teams standardizing research operations.",
    description: "Balanced plan with team controls, stronger AI quotas, and collaboration access.",
    price: "59",
    currency: "USD",
    billingInterval: "monthly",
    status: "active",
    trialDays: "14",
    ctaLabel: "Upgrade to Growth",
    isFeatured: true,
    features: [
      "Everything in Starter",
      "Shared team workspaces",
      "Priority summarization queue",
      "Usage analytics dashboard",
      "Slack alerts",
    ],
    limits: [
      { id: "growth-seats", label: "Seats", value: "5" },
      { id: "growth-workspaces", label: "Workspaces", value: "10" },
      { id: "growth-storage", label: "Storage", value: "100 GB" },
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "For operators with higher compliance and automation needs.",
    description: "Advanced controls for larger teams, custom onboarding, and elevated support coverage.",
    price: "199",
    currency: "USD",
    billingInterval: "monthly",
    status: "draft",
    trialDays: "30",
    ctaLabel: "Contact Sales",
    isFeatured: false,
    features: [
      "Unlimited AI summaries",
      "SSO and audit history",
      "Custom usage limits",
      "API and webhook access",
      "Dedicated success channel",
    ],
    limits: [
      { id: "scale-seats", label: "Seats", value: "25" },
      { id: "scale-workspaces", label: "Workspaces", value: "Unlimited" },
      { id: "scale-storage", label: "Storage", value: "1 TB" },
    ],
  },
];

const intervalOptions: BillingInterval[] = ["monthly", "yearly", "lifetime"];
const statusOptions: PlanStatus[] = ["active", "draft", "archived"];

export default function PlansPage() {
  const [plans, setPlans] = useState<PlanRecord[]>(seedPlans);
  const [selectedPlanId, setSelectedPlanId] = useState(seedPlans[1].id);

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.id === selectedPlanId) ?? plans[0],
    [plans, selectedPlanId]
  );

  const updateSelectedPlan = <K extends keyof PlanRecord>(
    key: K,
    value: PlanRecord[K]
  ) => {
    if (!selectedPlan) return;

    setPlans((currentPlans) =>
      currentPlans.map((plan) =>
        plan.id === selectedPlan.id ? { ...plan, [key]: value } : plan
      )
    );
  };

  const addPlan = () => {
    const id = `plan-${Date.now()}`;
    const newPlan: PlanRecord = {
      id,
      name: "New Plan",
      tagline: "Describe who this plan is for.",
      description: "Add plan positioning, packaging logic, and what makes it valuable.",
      price: "0",
      currency: "USD",
      billingInterval: "monthly",
      status: "draft",
      trialDays: "0",
      ctaLabel: "Get Started",
      isFeatured: false,
      features: ["New feature"],
      limits: [{ id: `${id}-limit-1`, label: "Seats", value: "1" }],
    };

    setPlans((currentPlans) => [newPlan, ...currentPlans]);
    setSelectedPlanId(id);
  };

  const duplicatePlan = () => {
    if (!selectedPlan) return;

    const duplicateId = `plan-${Date.now()}`;
    const duplicate: PlanRecord = {
      ...selectedPlan,
      id: duplicateId,
      name: `${selectedPlan.name} Copy`,
      status: "draft",
      limits: selectedPlan.limits.map((limit, index) => ({
        ...limit,
        id: `${duplicateId}-limit-${index + 1}`,
      })),
    };

    setPlans((currentPlans) => [duplicate, ...currentPlans]);
    setSelectedPlanId(duplicateId);
  };

  const deletePlan = () => {
    if (!selectedPlan || plans.length === 1) return;

    const remainingPlans = plans.filter((plan) => plan.id !== selectedPlan.id);
    setPlans(remainingPlans);
    setSelectedPlanId(remainingPlans[0].id);
  };

  const updateFeature = (featureIndex: number, value: string) => {
    if (!selectedPlan) return;

    const nextFeatures = [...selectedPlan.features];
    nextFeatures[featureIndex] = value;
    updateSelectedPlan("features", nextFeatures);
  };

  const addFeature = () => {
    if (!selectedPlan) return;
    updateSelectedPlan("features", [...selectedPlan.features, "New feature"]);
  };

  const removeFeature = (featureIndex: number) => {
    if (!selectedPlan || selectedPlan.features.length === 1) return;
    updateSelectedPlan(
      "features",
      selectedPlan.features.filter((_, index) => index !== featureIndex)
    );
  };

  const updateLimit = (
    limitIndex: number,
    key: keyof PlanLimit,
    value: string
  ) => {
    if (!selectedPlan) return;

    const nextLimits = selectedPlan.limits.map((limit, index) =>
      index === limitIndex ? { ...limit, [key]: value } : limit
    );

    updateSelectedPlan("limits", nextLimits);
  };

  const addLimit = () => {
    if (!selectedPlan) return;

    updateSelectedPlan("limits", [
      ...selectedPlan.limits,
      {
        id: `${selectedPlan.id}-limit-${Date.now()}`,
        label: "New limit",
        value: "Value",
      },
    ]);
  };

  const removeLimit = (limitIndex: number) => {
    if (!selectedPlan || selectedPlan.limits.length === 1) return;
    updateSelectedPlan(
      "limits",
      selectedPlan.limits.filter((_, index) => index !== limitIndex)
    );
  };

  const activePlans = plans.filter((plan) => plan.status === "active").length;
  const featuredPlans = plans.filter((plan) => plan.isFeatured).length;

  return (
    <div className="flex-1 w-full bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-6 pb-10">
        <div className="rounded-[28px] border border-border/70 bg-gradient-to-br from-card via-card to-muted/30 px-6 py-8 shadow-sm md:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <Badge variant="outline" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.24em]">
                Subscription Catalog
              </Badge>
              <div className="space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                  Build and manage SaaS pricing plans in one place.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                  Create plans, tune price points, define subscription limits, and keep feature packaging aligned with your product tiers.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={duplicatePlan} disabled={!selectedPlan}>
                <Layers3 className="size-4" />
                Duplicate Plan
              </Button>
              <Button onClick={addPlan}>
                <Plus className="size-4" />
                Add Plan
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <OverviewCard
              icon={CircleDollarSign}
              label="Live plans"
              value={String(activePlans)}
              hint="Currently visible to customers"
            />
            <OverviewCard
              icon={Sparkles}
              label="Featured plans"
              value={String(featuredPlans)}
              hint="Highlighted in the pricing table"
            />
            <OverviewCard
              icon={ShieldCheck}
              label="Plan variants"
              value={String(plans.length)}
              hint="Draft, active, and archived offers"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
          <Card className="border-border/70 py-0">
            <CardHeader className="border-b border-border/70 py-5">
              <CardTitle>Plans</CardTitle>
              <CardDescription>Select a plan to edit packaging, limits, and pricing.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 px-4 py-4">
              {plans.map((plan) => {
                const isSelected = selectedPlan?.id === plan.id;

                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition-colors",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border/70 bg-background hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{plan.name}</span>
                          {plan.isFeatured ? <Badge>Featured</Badge> : null}
                        </div>
                        <p className="text-xs text-muted-foreground">{plan.tagline}</p>
                      </div>
                      <Badge variant={plan.status === "active" ? "default" : "secondary"}>
                        {plan.status}
                      </Badge>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <div className="text-xl font-semibold">
                          {formatPrice(plan.currency, plan.price)}
                        </div>
                        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                          {plan.billingInterval}
                        </div>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        <div>{plan.features.length} features</div>
                        <div>{plan.limits.length} limits</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {selectedPlan ? (
            <div className="space-y-6">
              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>Plan editor</CardTitle>
                  <CardDescription>
                    Update commercial packaging and subscription rules for {selectedPlan.name}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8 pt-6">
                  <section className="grid gap-4 md:grid-cols-2">
                    <Field label="Plan name">
                      <Input
                        value={selectedPlan.name}
                        onChange={(event) => updateSelectedPlan("name", event.target.value)}
                        placeholder="Growth"
                      />
                    </Field>
                    <Field label="Tagline">
                      <Input
                        value={selectedPlan.tagline}
                        onChange={(event) => updateSelectedPlan("tagline", event.target.value)}
                        placeholder="Best for scaling teams"
                      />
                    </Field>
                    <Field label="Price">
                      <Input
                        type="number"
                        min="0"
                        value={selectedPlan.price}
                        onChange={(event) => updateSelectedPlan("price", event.target.value)}
                        placeholder="59"
                      />
                    </Field>
                    <Field label="Currency">
                      <Input
                        value={selectedPlan.currency}
                        onChange={(event) =>
                          updateSelectedPlan("currency", event.target.value.toUpperCase())
                        }
                        maxLength={3}
                        placeholder="USD"
                      />
                    </Field>
                    <Field label="Billing interval">
                      <div className="grid grid-cols-3 gap-2">
                        {intervalOptions.map((option) => (
                          <Button
                            key={option}
                            type="button"
                            variant={selectedPlan.billingInterval === option ? "default" : "outline"}
                            className="capitalize"
                            onClick={() => updateSelectedPlan("billingInterval", option)}
                          >
                            {option}
                          </Button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Status">
                      <div className="grid grid-cols-3 gap-2">
                        {statusOptions.map((option) => (
                          <Button
                            key={option}
                            type="button"
                            variant={selectedPlan.status === option ? "default" : "outline"}
                            className="capitalize"
                            onClick={() => updateSelectedPlan("status", option)}
                          >
                            {option}
                          </Button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Trial days">
                      <Input
                        type="number"
                        min="0"
                        value={selectedPlan.trialDays}
                        onChange={(event) => updateSelectedPlan("trialDays", event.target.value)}
                        placeholder="14"
                      />
                    </Field>
                    <Field label="CTA label">
                      <Input
                        value={selectedPlan.ctaLabel}
                        onChange={(event) => updateSelectedPlan("ctaLabel", event.target.value)}
                        placeholder="Start free trial"
                      />
                    </Field>
                    <Field label="Description" className="md:col-span-2">
                      <textarea
                        value={selectedPlan.description}
                        onChange={(event) => updateSelectedPlan("description", event.target.value)}
                        rows={4}
                        className="flex min-h-[112px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                        placeholder="Explain the value of this plan."
                      />
                    </Field>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="font-medium">Feature list</h2>
                        <p className="text-sm text-muted-foreground">
                          Control which product capabilities are included in this subscription.
                        </p>
                      </div>
                      <Button type="button" variant="outline" onClick={addFeature}>
                        <Plus className="size-4" />
                        Add Feature
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {selectedPlan.features.map((feature, index) => (
                        <div key={`${selectedPlan.id}-feature-${index}`} className="flex gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/40">
                            <Check className="size-4 text-muted-foreground" />
                          </div>
                          <Input
                            value={feature}
                            onChange={(event) => updateFeature(index, event.target.value)}
                            placeholder="Unlimited saved notes"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => removeFeature(index)}
                            disabled={selectedPlan.features.length === 1}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="font-medium">Usage limits</h2>
                        <p className="text-sm text-muted-foreground">
                          Define hard limits or allowance amounts for this plan.
                        </p>
                      </div>
                      <Button type="button" variant="outline" onClick={addLimit}>
                        <Plus className="size-4" />
                        Add Limit
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {selectedPlan.limits.map((limit, index) => (
                        <div
                          key={limit.id}
                          className="grid gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,180px)_auto]"
                        >
                          <Input
                            value={limit.label}
                            onChange={(event) => updateLimit(index, "label", event.target.value)}
                            placeholder="Seats"
                          />
                          <Input
                            value={limit.value}
                            onChange={(event) => updateLimit(index, "value", event.target.value)}
                            placeholder="5"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => removeLimit(index)}
                            disabled={selectedPlan.limits.length === 1}
                          >
                            <Trash2 className="size-4" />
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border/70 bg-muted/20 p-4">
                    <div className="space-y-1">
                      <div className="font-medium">Visibility and merchandising</div>
                      <p className="text-sm text-muted-foreground">
                        Featured plans usually get default emphasis on the public pricing page.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant={selectedPlan.isFeatured ? "default" : "outline"}
                      onClick={() => updateSelectedPlan("isFeatured", !selectedPlan.isFeatured)}
                    >
                      {selectedPlan.isFeatured ? "Featured" : "Mark as Featured"}
                    </Button>
                  </section>
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
                <Card className="border-border/70">
                  <CardHeader className="border-b border-border/70">
                    <CardTitle>Pricing preview</CardTitle>
                    <CardDescription>
                      Quick internal preview of how this tier is packaged.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="rounded-[24px] border border-border/70 bg-gradient-to-br from-background to-muted/30 p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-2xl font-semibold">{selectedPlan.name}</h3>
                            {selectedPlan.isFeatured ? <Badge>Featured</Badge> : null}
                          </div>
                          <p className="text-sm text-muted-foreground">{selectedPlan.tagline}</p>
                        </div>
                        <Badge variant={selectedPlan.status === "active" ? "default" : "secondary"}>
                          {selectedPlan.status}
                        </Badge>
                      </div>

                      <div className="mt-6 flex items-end gap-2">
                        <span className="text-4xl font-semibold">
                          {formatPrice(selectedPlan.currency, selectedPlan.price)}
                        </span>
                        <span className="pb-1 text-sm text-muted-foreground">
                          / {selectedPlan.billingInterval}
                        </span>
                      </div>

                      <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {selectedPlan.description}
                      </p>

                      <div className="mt-6 grid gap-3 md:grid-cols-2">
                        {selectedPlan.features.map((feature, index) => (
                          <div key={`${selectedPlan.id}-preview-feature-${index}`} className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/80 px-4 py-3 text-sm">
                            <Check className="size-4 text-primary" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/70">
                  <CardHeader className="border-b border-border/70">
                    <CardTitle>Plan controls</CardTitle>
                    <CardDescription>Quick admin actions for this plan.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-6">
                    <Button className="w-full" onClick={addPlan}>
                      <Plus className="size-4" />
                      Create Another Plan
                    </Button>
                    <Button className="w-full" variant="outline" onClick={duplicatePlan}>
                      <Layers3 className="size-4" />
                      Duplicate This Plan
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={deletePlan}
                      disabled={plans.length === 1}
                    >
                      <Trash2 className="size-4" />
                      Delete Selected Plan
                    </Button>
                    <div className="rounded-xl border border-border/70 bg-muted/30 p-4 text-sm text-muted-foreground">
                      This page is currently local-state driven. Connect it to your pricing API or database next so create and edit actions persist.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function OverviewCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-2xl font-semibold">{value}</div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-muted/40">
          <Icon className="size-5 text-muted-foreground" />
        </div>
      </div>
      <div className="mt-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
        {hint}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

function formatPrice(currency: string, price: string) {
  const parsedPrice = Number(price);
  const normalizedCurrency = (currency || "USD").toUpperCase();

  if (Number.isNaN(parsedPrice)) {
    return `${normalizedCurrency} ${price}`;
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      maximumFractionDigits: parsedPrice % 1 === 0 ? 0 : 2,
    }).format(parsedPrice);
  } catch {
    return `${normalizedCurrency} ${parsedPrice}`;
  }
}
