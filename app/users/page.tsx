"use client";

import type { ComponentType, ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Ban,
  BadgePercent,
  Gift,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Unlock,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type ProductStatus = "active" | "blocked" | "free-access" | "trial";
type RiskLevel = "low" | "medium" | "high";
type UserStatus = "active" | "flagged" | "blocked";

type Offer = {
  id: string;
  title: string;
  code: string;
  discountLabel: string;
  expiresOn: string;
};

type AbuseFlag = {
  id: string;
  reason: string;
  level: RiskLevel;
  notedOn: string;
};

type ProductAccess = {
  id: string;
  productName: string;
  planName: string;
  status: ProductStatus;
  priceLabel: string;
  complimentaryUntil: string;
  offerNote: string;
  blockedReason: string;
};

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  company: string;
  joinedOn: string;
  status: UserStatus;
  riskLevel: RiskLevel;
  blockedGlobally: boolean;
  globalBlockReason: string;
  notes: string;
  tags: string[];
  offers: Offer[];
  abuseFlags: AbuseFlag[];
  products: ProductAccess[];
};

const initialUsers: ManagedUser[] = [
  {
    id: "usr_7F1B2A",
    name: "Ava Reynolds",
    email: "ava@northpeak.io",
    company: "Northpeak",
    joinedOn: "2026-01-12",
    status: "active",
    riskLevel: "low",
    blockedGlobally: false,
    globalBlockReason: "",
    notes: "High-value customer evaluating multiple Browsenote products for the research team.",
    tags: ["priority-account", "annual-renewal"],
    offers: [
      {
        id: "offer-ava-1",
        title: "Upgrade Incentive",
        code: "NORTHPEAK20",
        discountLabel: "20% off for 3 months",
        expiresOn: "2026-05-15",
      },
    ],
    abuseFlags: [],
    products: [
      {
        id: "ava-core",
        productName: "Browsenote Core",
        planName: "Growth",
        status: "active",
        priceLabel: "$59/mo",
        complimentaryUntil: "",
        offerNote: "Eligible for annual conversion discount",
        blockedReason: "",
      },
      {
        id: "ava-copilot",
        productName: "Research Copilot",
        planName: "Trial",
        status: "trial",
        priceLabel: "$0",
        complimentaryUntil: "2026-04-30",
        offerNote: "7-day pilot extension available",
        blockedReason: "",
      },
      {
        id: "ava-images",
        productName: "Image Studio",
        planName: "Not subscribed",
        status: "free-access",
        priceLabel: "$0",
        complimentaryUntil: "2026-04-22",
        offerNote: "Temporary design team access",
        blockedReason: "",
      },
    ],
  },
  {
    id: "usr_90QPL1",
    name: "Marcus Lee",
    email: "marcus@soloops.dev",
    company: "SoloOps",
    joinedOn: "2025-11-07",
    status: "flagged",
    riskLevel: "medium",
    blockedGlobally: false,
    globalBlockReason: "",
    notes: "Repeated promo-code requests and unusually high extension usage across products.",
    tags: ["payment-risk", "manual-review"],
    offers: [
      {
        id: "offer-marcus-1",
        title: "Retention Offer",
        code: "SOLO15",
        discountLabel: "15% off monthly",
        expiresOn: "2026-04-25",
      },
    ],
    abuseFlags: [
      {
        id: "flag-marcus-1",
        reason: "Excessive trial resets requested from support",
        level: "medium",
        notedOn: "2026-04-10",
      },
    ],
    products: [
      {
        id: "marcus-core",
        productName: "Browsenote Core",
        planName: "Starter",
        status: "active",
        priceLabel: "$19/mo",
        complimentaryUntil: "",
        offerNote: "Eligible for downgrade-save offer",
        blockedReason: "",
      },
      {
        id: "marcus-copilot",
        productName: "Research Copilot",
        planName: "Starter",
        status: "free-access",
        priceLabel: "$0",
        complimentaryUntil: "2026-04-20",
        offerNote: "Manual free access granted after support ticket",
        blockedReason: "",
      },
      {
        id: "marcus-api",
        productName: "API Access",
        planName: "Developer",
        status: "blocked",
        priceLabel: "$29/mo",
        complimentaryUntil: "",
        offerNote: "",
        blockedReason: "Blocked after rate-limit abuse review",
      },
    ],
  },
  {
    id: "usr_BX77KD",
    name: "Priya Nair",
    email: "priya@studioatlas.co",
    company: "Studio Atlas",
    joinedOn: "2026-02-19",
    status: "blocked",
    riskLevel: "high",
    blockedGlobally: true,
    globalBlockReason: "Chargeback pattern across two paid products.",
    notes: "Escalated to finance and support. Requires manual approval before reactivation.",
    tags: ["chargeback", "blocked"],
    offers: [],
    abuseFlags: [
      {
        id: "flag-priya-1",
        reason: "Chargeback triggered after complimentary extension",
        level: "high",
        notedOn: "2026-04-08",
      },
      {
        id: "flag-priya-2",
        reason: "Multiple account ownership mismatch signals",
        level: "high",
        notedOn: "2026-04-12",
      },
    ],
    products: [
      {
        id: "priya-core",
        productName: "Browsenote Core",
        planName: "Growth",
        status: "blocked",
        priceLabel: "$59/mo",
        complimentaryUntil: "",
        offerNote: "",
        blockedReason: "Global block applied",
      },
      {
        id: "priya-images",
        productName: "Image Studio",
        planName: "Pro",
        status: "blocked",
        priceLabel: "$39/mo",
        complimentaryUntil: "",
        offerNote: "",
        blockedReason: "Global block applied",
      },
    ],
  },
];

const userStatusFilters: Array<"all" | UserStatus> = ["all", "active", "flagged", "blocked"];

export default function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [selectedUserId, setSelectedUserId] = useState(initialUsers[0].id);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.company.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : user.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter, users]);

  const selectedUser = useMemo(() => {
    return users.find((user) => user.id === selectedUserId) ?? filteredUsers[0] ?? users[0];
  }, [filteredUsers, selectedUserId, users]);

  const updateSelectedUser = <K extends keyof ManagedUser>(
    key: K,
    value: ManagedUser[K]
  ) => {
    if (!selectedUser) return;

    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === selectedUser.id ? { ...user, [key]: value } : user
      )
    );
  };

  const updateSelectedProduct = (
    productId: string,
    key: keyof ProductAccess,
    value: string
  ) => {
    if (!selectedUser) return;

    updateSelectedUser(
      "products",
      selectedUser.products.map((product) =>
        product.id === productId ? { ...product, [key]: value } : product
      )
    );
  };

  const updateSelectedProductStatus = (
    productId: string,
    status: ProductStatus
  ) => {
    if (!selectedUser) return;

    const nextProducts = selectedUser.products.map((product) => {
      if (product.id !== productId) return product;

      return {
        ...product,
        status,
        complimentaryUntil: status === "free-access" || status === "trial"
          ? product.complimentaryUntil || getFutureDate(14)
          : "",
        blockedReason: status === "blocked"
          ? product.blockedReason || "Manually blocked by admin"
          : "",
      };
    });

    updateSelectedUser("products", nextProducts);
  };

  const addOffer = () => {
    if (!selectedUser) return;

    updateSelectedUser("offers", [
      ...selectedUser.offers,
      {
        id: `offer-${Date.now()}`,
        title: "Personalized Offer",
        code: "CUSTOM10",
        discountLabel: "10% off",
        expiresOn: getFutureDate(7),
      },
    ]);
  };

  const updateOffer = (offerId: string, key: keyof Offer, value: string) => {
    if (!selectedUser) return;

    updateSelectedUser(
      "offers",
      selectedUser.offers.map((offer) =>
        offer.id === offerId ? { ...offer, [key]: value } : offer
      )
    );
  };

  const removeOffer = (offerId: string) => {
    if (!selectedUser) return;
    updateSelectedUser(
      "offers",
      selectedUser.offers.filter((offer) => offer.id !== offerId)
    );
  };

  const addAbuseFlag = () => {
    if (!selectedUser) return;

    updateSelectedUser("abuseFlags", [
      ...selectedUser.abuseFlags,
      {
        id: `flag-${Date.now()}`,
        reason: "Manual review required",
        level: "medium",
        notedOn: todayDate(),
      },
    ]);
  };

  const updateAbuseFlag = (
    flagId: string,
    key: keyof AbuseFlag,
    value: string
  ) => {
    if (!selectedUser) return;

    updateSelectedUser(
      "abuseFlags",
      selectedUser.abuseFlags.map((flag) =>
        flag.id === flagId ? { ...flag, [key]: value as AbuseFlag[keyof AbuseFlag] } : flag
      )
    );
  };

  const removeAbuseFlag = (flagId: string) => {
    if (!selectedUser) return;
    updateSelectedUser(
      "abuseFlags",
      selectedUser.abuseFlags.filter((flag) => flag.id !== flagId)
    );
  };

  const toggleGlobalBlock = () => {
    if (!selectedUser) return;

    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.id !== selectedUser.id) return user;

        const blockedGlobally = !user.blockedGlobally;

        return {
          ...user,
          blockedGlobally,
          status: blockedGlobally ? "blocked" : "active",
          globalBlockReason: blockedGlobally
            ? user.globalBlockReason || "Access blocked by admin review"
            : "",
          products: user.products.map((product) => ({
            ...product,
            status: blockedGlobally
              ? "blocked"
              : product.status === "blocked"
                ? "active"
                : product.status,
            blockedReason: blockedGlobally ? "Global block applied" : "",
          })),
        };
      })
    );
  };

  const grantFreeAccessAllProducts = () => {
    if (!selectedUser) return;

    updateSelectedUser(
      "products",
      selectedUser.products.map((product) => ({
        ...product,
        status: "free-access",
        complimentaryUntil: getFutureDate(14),
        blockedReason: "",
      }))
    );
  };

  const totalBlocked = users.filter((user) => user.blockedGlobally).length;
  const totalFlagged = users.filter((user) => user.status === "flagged").length;
  const totalOffers = users.reduce((count, user) => count + user.offers.length, 0);
  const activeFreeAccess = users.reduce(
    (count, user) =>
      count + user.products.filter((product) => product.status === "free-access").length,
    0
  );

  return (
    <div className="flex-1 w-full bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-6 pb-10">
        <div className="rounded-[28px] border border-border/70 bg-gradient-to-br from-card via-card to-muted/30 px-6 py-8 shadow-sm md:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <Badge variant="outline" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.24em]">
                Customer Control Center
              </Badge>
              <div className="space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                  Manage users, offers, access, risk, and product permissions.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                  Review each customer across Browsenote products, grant targeted offers, extend complimentary access, flag abuse, or block service access when necessary.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={grantFreeAccessAllProducts} disabled={!selectedUser}>
                <Gift className="size-4" />
                Grant 14-Day Free Access
              </Button>
              <Button onClick={toggleGlobalBlock} disabled={!selectedUser}>
                {selectedUser?.blockedGlobally ? <Unlock className="size-4" /> : <Lock className="size-4" />}
                {selectedUser?.blockedGlobally ? "Unblock User" : "Block User"}
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <OverviewCard icon={ShieldAlert} label="Flagged users" value={String(totalFlagged)} hint="Accounts in manual review" />
            <OverviewCard icon={Ban} label="Blocked users" value={String(totalBlocked)} hint="Globally blocked from service" />
            <OverviewCard icon={BadgePercent} label="Active offers" value={String(totalOffers)} hint="Custom retention and upgrade offers" />
            <OverviewCard icon={Sparkles} label="Free access grants" value={String(activeFreeAccess)} hint="Product-level complimentary access windows" />
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card className="border-border/70">
              <CardHeader className="border-b border-border/70">
                <CardTitle>Users</CardTitle>
                <CardDescription>Search and filter customers before opening account controls.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    className="pl-9"
                    placeholder="Search name, email, or company"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
                  {userStatusFilters.map((filter) => (
                    <Button
                      key={filter}
                      type="button"
                      variant={statusFilter === filter ? "default" : "outline"}
                      className="capitalize"
                      onClick={() => setStatusFilter(filter)}
                    >
                      {filter}
                    </Button>
                  ))}
                </div>

                <div className="rounded-2xl border border-border/70">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>User</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Products</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                            No users match this filter.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow
                            key={user.id}
                            className={cn(
                              "cursor-pointer",
                              selectedUser?.id === user.id && "bg-muted/40"
                            )}
                            onClick={() => setSelectedUserId(user.id)}
                          >
                            <TableCell className="whitespace-normal">
                              <div className="space-y-1">
                                <div className="font-medium">{user.name}</div>
                                <div className="text-xs text-muted-foreground">{user.email}</div>
                                <div className="text-xs text-muted-foreground">{user.company}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <StatusBadge status={user.status} />
                                <RiskBadge level={user.riskLevel} />
                              </div>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {user.products.length} products
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70">
              <CardHeader className="border-b border-border/70">
                <CardTitle>Access matrix</CardTitle>
                <CardDescription>Quick product-level view for the selected user.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 pt-6">
                {selectedUser?.products.map((product) => (
                  <div key={product.id} className="rounded-2xl border border-border/70 bg-muted/20 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{product.productName}</div>
                        <div className="text-xs text-muted-foreground">{product.planName}</div>
                      </div>
                      <ProductStatusBadge status={product.status} />
                    </div>
                    <div className="mt-3 text-xs text-muted-foreground">
                      {product.status === "free-access" || product.status === "trial"
                        ? `Access until ${product.complimentaryUntil || "not set"}`
                        : product.status === "blocked"
                          ? product.blockedReason || "Blocked"
                          : product.priceLabel}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {selectedUser ? (
            <div className="space-y-6">
              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>User profile</CardTitle>
                  <CardDescription>Account-level controls and internal notes for {selectedUser.name}.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8 pt-6">
                  <section className="grid gap-4 md:grid-cols-2">
                    <Field label="Full name">
                      <Input
                        value={selectedUser.name}
                        onChange={(event) => updateSelectedUser("name", event.target.value)}
                      />
                    </Field>
                    <Field label="Email">
                      <Input
                        value={selectedUser.email}
                        onChange={(event) => updateSelectedUser("email", event.target.value)}
                      />
                    </Field>
                    <Field label="Company">
                      <Input
                        value={selectedUser.company}
                        onChange={(event) => updateSelectedUser("company", event.target.value)}
                      />
                    </Field>
                    <Field label="Joined on">
                      <Input
                        type="date"
                        value={selectedUser.joinedOn}
                        onChange={(event) => updateSelectedUser("joinedOn", event.target.value)}
                      />
                    </Field>
                    <Field label="Account status">
                      <div className="grid grid-cols-3 gap-2">
                        {(["active", "flagged", "blocked"] as UserStatus[]).map((status) => (
                          <Button
                            key={status}
                            type="button"
                            variant={selectedUser.status === status ? "default" : "outline"}
                            className="capitalize"
                            onClick={() => updateSelectedUser("status", status)}
                          >
                            {status}
                          </Button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Risk level">
                      <div className="grid grid-cols-3 gap-2">
                        {(["low", "medium", "high"] as RiskLevel[]).map((level) => (
                          <Button
                            key={level}
                            type="button"
                            variant={selectedUser.riskLevel === level ? "default" : "outline"}
                            className="capitalize"
                            onClick={() => updateSelectedUser("riskLevel", level)}
                          >
                            {level}
                          </Button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Internal notes" className="md:col-span-2">
                      <textarea
                        value={selectedUser.notes}
                        onChange={(event) => updateSelectedUser("notes", event.target.value)}
                        rows={4}
                        className="flex min-h-[112px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                      />
                    </Field>
                  </section>

                  <section className="rounded-2xl border border-dashed border-border/70 bg-muted/20 p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <div className="font-medium">Global access control</div>
                        <p className="text-sm text-muted-foreground">
                          Block the user from all Browsenote services or restore normal product access.
                        </p>
                      </div>
                      <Button onClick={toggleGlobalBlock} variant={selectedUser.blockedGlobally ? "outline" : "default"}>
                        {selectedUser.blockedGlobally ? "Remove Global Block" : "Apply Global Block"}
                      </Button>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-[180px_minmax(0,1fr)]">
                      <div className="text-sm font-medium">Block reason</div>
                      <Input
                        value={selectedUser.globalBlockReason}
                        onChange={(event) => updateSelectedUser("globalBlockReason", event.target.value)}
                        placeholder="Reason for blocking this user"
                      />
                    </div>
                  </section>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>Product access management</CardTitle>
                  <CardDescription>Manage per-product plans, free access windows, offers, and blocks.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {selectedUser.products.map((product) => (
                    <div key={product.id} className="rounded-[22px] border border-border/70 bg-gradient-to-br from-background to-muted/20 p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{product.productName}</h3>
                            <ProductStatusBadge status={product.status} />
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Current plan: {product.planName} · {product.priceLabel}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {(["active", "trial", "free-access", "blocked"] as ProductStatus[]).map((status) => (
                            <Button
                              key={status}
                              type="button"
                              variant={product.status === status ? "default" : "outline"}
                              className="capitalize"
                              onClick={() => updateSelectedProductStatus(product.id, status)}
                            >
                              {status === "free-access" ? "Free access" : status}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <Field label="Plan name">
                          <Input
                            value={product.planName}
                            onChange={(event) => updateSelectedProduct(product.id, "planName", event.target.value)}
                          />
                        </Field>
                        <Field label="Price label">
                          <Input
                            value={product.priceLabel}
                            onChange={(event) => updateSelectedProduct(product.id, "priceLabel", event.target.value)}
                          />
                        </Field>
                        <Field label="Free access until">
                          <Input
                            type="date"
                            value={product.complimentaryUntil}
                            onChange={(event) => updateSelectedProduct(product.id, "complimentaryUntil", event.target.value)}
                          />
                        </Field>
                        <Field label="Blocked reason">
                          <Input
                            value={product.blockedReason}
                            onChange={(event) => updateSelectedProduct(product.id, "blockedReason", event.target.value)}
                            placeholder="Reason for product block"
                          />
                        </Field>
                        <Field label="Offer note" className="md:col-span-2">
                          <Input
                            value={product.offerNote}
                            onChange={(event) => updateSelectedProduct(product.id, "offerNote", event.target.value)}
                            placeholder="Notes about upgrade, retention, or manual packaging"
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="border-border/70">
                  <CardHeader className="border-b border-border/70">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <CardTitle>Personalized offers</CardTitle>
                        <CardDescription>Create targeted promos per user.</CardDescription>
                      </div>
                      <Button type="button" variant="outline" onClick={addOffer}>
                        <Plus className="size-4" />
                        Add Offer
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    {selectedUser.offers.length === 0 ? (
                      <EmptyState
                        icon={Gift}
                        title="No active offers"
                        description="Create one-off discounts, renewal incentives, or recovery offers for this user."
                      />
                    ) : (
                      selectedUser.offers.map((offer) => (
                        <div key={offer.id} className="space-y-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
                          <Field label="Offer title">
                            <Input
                              value={offer.title}
                              onChange={(event) => updateOffer(offer.id, "title", event.target.value)}
                            />
                          </Field>
                          <div className="grid gap-3 md:grid-cols-2">
                            <Field label="Promo code">
                              <Input
                                value={offer.code}
                                onChange={(event) => updateOffer(offer.id, "code", event.target.value.toUpperCase())}
                              />
                            </Field>
                            <Field label="Expires on">
                              <Input
                                type="date"
                                value={offer.expiresOn}
                                onChange={(event) => updateOffer(offer.id, "expiresOn", event.target.value)}
                              />
                            </Field>
                          </div>
                          <Field label="Discount label">
                            <Input
                              value={offer.discountLabel}
                              onChange={(event) => updateOffer(offer.id, "discountLabel", event.target.value)}
                            />
                          </Field>
                          <Button type="button" variant="outline" onClick={() => removeOffer(offer.id)}>
                            Remove Offer
                          </Button>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card className="border-border/70">
                  <CardHeader className="border-b border-border/70">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <CardTitle>Abuse and trust review</CardTitle>
                        <CardDescription>Track suspicious behavior and moderation history.</CardDescription>
                      </div>
                      <Button type="button" variant="outline" onClick={addAbuseFlag}>
                        <AlertTriangle className="size-4" />
                        Add Flag
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    {selectedUser.abuseFlags.length === 0 ? (
                      <EmptyState
                        icon={ShieldAlert}
                        title="No abuse flags"
                        description="Use flags for payment abuse, spam behavior, excessive trial resets, or policy violations."
                      />
                    ) : (
                      selectedUser.abuseFlags.map((flag) => (
                        <div key={flag.id} className="space-y-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
                          <Field label="Reason">
                            <Input
                              value={flag.reason}
                              onChange={(event) => updateAbuseFlag(flag.id, "reason", event.target.value)}
                            />
                          </Field>
                          <div className="grid gap-3 md:grid-cols-2">
                            <Field label="Risk level">
                              <div className="grid grid-cols-3 gap-2">
                                {(["low", "medium", "high"] as RiskLevel[]).map((level) => (
                                  <Button
                                    key={level}
                                    type="button"
                                    variant={flag.level === level ? "default" : "outline"}
                                    className="capitalize"
                                    onClick={() => updateAbuseFlag(flag.id, "level", level)}
                                  >
                                    {level}
                                  </Button>
                                ))}
                              </div>
                            </Field>
                            <Field label="Noted on">
                              <Input
                                type="date"
                                value={flag.notedOn}
                                onChange={(event) => updateAbuseFlag(flag.id, "notedOn", event.target.value)}
                              />
                            </Field>
                          </div>
                          <Button type="button" variant="outline" onClick={() => removeAbuseFlag(flag.id)}>
                            Remove Flag
                          </Button>
                        </div>
                      ))
                    )}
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

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 p-6 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-background">
        <Icon className="size-5 text-muted-foreground" />
      </div>
      <div className="mt-3 font-medium">{title}</div>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: UserStatus }) {
  const variant =
    status === "active" ? "default" : status === "flagged" ? "secondary" : "destructive";

  return <Badge variant={variant}>{status}</Badge>;
}

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <Badge variant="outline" className="capitalize">
      {level} risk
    </Badge>
  );
}

function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const variants: Record<ProductStatus, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    trial: "secondary",
    "free-access": "outline",
    blocked: "destructive",
  };

  return (
    <Badge variant={variants[status]} className="capitalize">
      {status === "free-access" ? "free access" : status}
    </Badge>
  );
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getFutureDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}
