"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderPlus,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  createMenuCategoryAction,
  createMenuItemAction,
  deleteMenuItemAction,
  toggleMenuAvailabilityAction,
  updateMenuItemAction,
} from "@/app/actions/merchant";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { MEDIA } from "@/config/media";
import {
  DEMO_STORAGE_KEYS,
  PRODUCT_PHOTO_PRESETS,
  type MerchantCategoryDTO,
  type MerchantMenuItemDTO,
} from "@/lib/merchant-demo-data";
import { menuItemSchema } from "@/lib/validators/merchant";
import { formatRupiah } from "@/lib/utils";
import type { ApprovalStatus } from "@/types/database.types";

interface MerchantMenuManagerProps {
  initialItems: MerchantMenuItemDTO[];
  initialCategories: MerchantCategoryDTO[];
  isDemoMode: boolean;
}

function ApprovalStatusBadge({ status }: { status: ApprovalStatus }) {
  if (status === "approved") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" />
        Disetujui
      </Badge>
    );
  }
  if (status === "rejected") {
    return (
      <Badge variant="danger">
        <XCircle className="h-3 w-3" />
        Ditolak
      </Badge>
    );
  }
  return (
    <Badge variant="warning">
      <Clock className="h-3 w-3" />
      Menunggu persetujuan
    </Badge>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

export function MerchantMenuManager({
  initialItems,
  initialCategories,
  isDemoMode,
}: MerchantMenuManagerProps) {
  const router = useRouter();
  const [items, setItems] = React.useState<MerchantMenuItemDTO[]>(initialItems);
  const [categories, setCategories] =
    React.useState<MerchantCategoryDTO[]>(initialCategories);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | ApprovalStatus
  >("all");

  // Add / Edit / Resubmit Dialog state
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editingItem, setEditingItem] =
    React.useState<MerchantMenuItemDTO | null>(null);
  const [name, setName] = React.useState("");
  const [categoryId, setCategoryId] = React.useState<string>("");
  const [price, setPrice] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState<string>(
    MEDIA.menu["beras-premium-5kg"].src
  );
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string>(
    MEDIA.menu["beras-premium-5kg"].src
  );
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  // Delete confirmation dialog state
  const [deletingItem, setDeletingItem] =
    React.useState<MerchantMenuItemDTO | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  // Quick Add Category dialog state
  const [categoryDialogOpen, setCategoryDialogOpen] = React.useState(false);
  const [newCategoryName, setNewCategoryName] = React.useState("");
  const [addingCategory, setAddingCategory] = React.useState(false);

  // Hydrate demo localStorage when Supabase is not yet connected
  React.useEffect(() => {
    if (!isDemoMode) {
      setItems(initialItems);
      setCategories(initialCategories);
      return;
    }
    try {
      const savedProducts = localStorage.getItem(DEMO_STORAGE_KEYS.products);
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts) as MerchantMenuItemDTO[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedCats = localStorage.getItem(DEMO_STORAGE_KEYS.categories);
      if (savedCats) {
        const parsedCats = JSON.parse(savedCats) as MerchantCategoryDTO[];
        if (Array.isArray(parsedCats)) setCategories(parsedCats);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [isDemoMode, initialItems, initialCategories]);

  const persistDemoItems = (next: MerchantMenuItemDTO[]) => {
    setItems(next);
    if (isDemoMode) {
      try {
        localStorage.setItem(DEMO_STORAGE_KEYS.products, JSON.stringify(next));
      } catch {
        // Ignore quota issues
      }
    }
  };

  const persistDemoCategories = (next: MerchantCategoryDTO[]) => {
    setCategories(next);
    if (isDemoMode) {
      try {
        localStorage.setItem(DEMO_STORAGE_KEYS.categories, JSON.stringify(next));
      } catch {
        // Ignore quota issues
      }
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    setName("");
    setCategoryId(categories[0]?.id ?? "");
    setPrice("");
    setDescription("");
    const defaultImg = MEDIA.menu["beras-premium-5kg"].src;
    setImageUrl(defaultImg);
    setImagePreview(defaultImg);
    setImageFile(null);
    setFormError(null);
    setEditorOpen(true);
  };

  const openEditDialog = (item: MerchantMenuItemDTO) => {
    setEditingItem(item);
    setName(item.name);
    setCategoryId(item.category_id ?? "");
    setPrice(String(item.price));
    setDescription(item.description);
    const currentImg = item.image_url ?? MEDIA.placeholders.menuItem.src;
    setImageUrl(currentImg);
    setImagePreview(currentImg);
    setImageFile(null);
    setFormError(null);
    setEditorOpen(true);
  };

  const handleProductFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Format foto produk harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Ukuran foto produk maksimal 5 MB.");
      return;
    }

    setImageFile(file);
    try {
      const preview = await readFileAsDataUrl(file);
      setImagePreview(preview);
    } catch {
      setFormError("Gagal memuat pratinjau gambar.");
    }
  };

  const handlePickPreset = (src: string) => {
    setImageFile(null);
    setImageUrl(src);
    setImagePreview(src);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = menuItemSchema.safeParse({
      name,
      categoryId: categoryId || null,
      price,
      description,
      imageUrl,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.errors[0]?.message ?? "Periksa kembali data produk Anda."
      );
      return;
    }

    setSaving(true);
    try {
      if (isDemoMode) {
        const finalImg = imageFile ? imagePreview : imageUrl;
        if (editingItem) {
          const coreChanged =
            editingItem.name !== parsed.data.name ||
            editingItem.price !== parsed.data.price ||
            editingItem.description !== parsed.data.description ||
            (editingItem.image_url ?? "") !== finalImg ||
            editingItem.approval_status === "rejected";

          const updated = items.map((item) =>
            item.id === editingItem.id
              ? {
                  ...item,
                  name: parsed.data.name,
                  category_id: parsed.data.categoryId || null,
                  price: parsed.data.price,
                  description: parsed.data.description,
                  image_url: finalImg,
                  approval_status: coreChanged
                    ? ("pending" as ApprovalStatus)
                    : item.approval_status,
                  rejection_reason: coreChanged ? null : item.rejection_reason,
                }
              : item
          );
          persistDemoItems(updated);
          toast.success(
            editingItem.approval_status === "rejected"
              ? "Produk berhasil diajukan ulang untuk persetujuan admin."
              : "Produk berhasil diperbarui!"
          );
        } else {
          const created: MerchantMenuItemDTO = {
            id: `prod-${Date.now()}`,
            merchant_id: "demo-merchant-1",
            category_id: parsed.data.categoryId || null,
            name: parsed.data.name,
            description: parsed.data.description,
            price: parsed.data.price,
            image_url: finalImg,
            is_available: true,
            approval_status: "pending",
            rejection_reason: null,
            reviewed_at: null,
            created_at: new Date().toISOString(),
          };
          persistDemoItems([created, ...items]);
          toast.success(
            "Produk baru ditambahkan dan menunggu persetujuan admin."
          );
        }
        setEditorOpen(false);
        return;
      }

      // Live Supabase Server Action
      const formData = new FormData();
      if (editingItem) formData.set("id", editingItem.id);
      formData.set("name", parsed.data.name);
      formData.set("categoryId", parsed.data.categoryId ?? "");
      formData.set("price", String(parsed.data.price));
      formData.set("description", parsed.data.description);
      formData.set("imageUrl", imageUrl);
      if (imageFile) formData.set("imageFile", imageFile);

      const res = editingItem
        ? await updateMenuItemAction(formData)
        : await createMenuItemAction(formData);

      if (!res.success) {
        setFormError(res.error ?? "Gagal menyimpan produk.");
        toast.error(res.error ?? "Gagal menyimpan produk.");
        return;
      }

      toast.success(res.message ?? "Produk disimpan.");
      setEditorOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      if (isDemoMode) {
        persistDemoItems(items.filter((i) => i.id !== deletingItem.id));
        toast.success(`Produk "${deletingItem.name}" berhasil dihapus.`);
        setDeletingItem(null);
        return;
      }

      const res = await deleteMenuItemAction(deletingItem.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menghapus produk.");
        return;
      }
      toast.success(res.message ?? "Produk berhasil dihapus.");
      setDeletingItem(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStock = async (
    item: MerchantMenuItemDTO,
    nextAvailable: boolean
  ) => {
    // Optimistic update
    const prevItems = items;
    persistDemoItems(
      items.map((i) =>
        i.id === item.id ? { ...i, is_available: nextAvailable } : i
      )
    );

    if (isDemoMode) {
      toast.success(
        nextAvailable
          ? `Stok "${item.name}" tersedia (tanpa perlu persetujuan ulang).`
          : `"${item.name}" ditandai stok habis.`
      );
      return;
    }

    const res = await toggleMenuAvailabilityAction(item.id, nextAvailable);
    if (!res.success) {
      setItems(prevItems);
      toast.error(res.error ?? "Gagal mengubah stok.");
      return;
    }
    toast.success(res.message ?? "Stok diperbarui.");
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      toast.error("Nama kategori minimal 2 karakter.");
      return;
    }
    setAddingCategory(true);
    try {
      if (isDemoMode) {
        const created: MerchantCategoryDTO = {
          id: `cat-${Date.now()}`,
          name: trimmed,
        };
        persistDemoCategories([...categories, created]);
        toast.success(`Kategori "${trimmed}" ditambahkan.`);
        setNewCategoryName("");
        setCategoryDialogOpen(false);
        return;
      }

      const res = await createMenuCategoryAction(trimmed);
      if (!res.success || !res.data) {
        toast.error(res.error ?? "Gagal menambah kategori.");
        return;
      }
      setCategories((prev) => [...prev, res.data!]);
      toast.success(res.message ?? "Kategori ditambahkan.");
      setNewCategoryName("");
      setCategoryDialogOpen(false);
    } finally {
      setAddingCategory(false);
    }
  };

  const categoryNameById = React.useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const counts = React.useMemo(() => {
    return {
      all: items.length,
      approved: items.filter((i) => i.approval_status === "approved").length,
      pending: items.filter((i) => i.approval_status === "pending").length,
      rejected: items.filter((i) => i.approval_status === "rejected").length,
    };
  }, [items]);

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.approval_status === statusFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [items, searchQuery, statusFilter]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header + Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-forest-900">
            Kelola Produk Toko Kelontong
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tambah, edit, ganti foto, hapus produk, dan atur ketersediaan stok harian.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setCategoryDialogOpen(true)}
          >
            <FolderPlus className="h-4 w-4" />
            Tambah Kategori
          </Button>
          <Button type="button" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            Tambah Produk
          </Button>
        </div>
      </div>

      {/* Approval Policy Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-olive-600/25 bg-cream-300/75 p-4 text-sm text-forest-900"
      >
        <AlertCircle className="h-5 w-5 shrink-0 text-olive-600 mt-0.5" />
        <div>
          <p className="font-semibold">
            Produk baru akan tampil setelah disetujui admin
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Mengubah nama, harga, deskripsi, atau foto produk yang sudah
            disetujui akan mengirim produk kembali untuk ditinjau admin. Toggle{" "}
            <strong>Stok Tersedia</strong> langsung berlaku tanpa persetujuan ulang.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: "all", label: `Semua (${counts.all})` },
              { key: "approved", label: `Disetujui (${counts.approved})` },
              { key: "pending", label: `Menunggu (${counts.pending})` },
              { key: "rejected", label: `Ditolak (${counts.rejected})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={
                statusFilter === tab.key
                  ? "rounded-full bg-forest-900 px-3.5 py-1.5 text-xs font-semibold text-cream-100 transition-colors"
                  : "rounded-full bg-cream-200 px-3.5 py-1.5 text-xs font-medium text-forest-900/80 hover:bg-cream-300 transition-colors"
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Product Table */}
      {filteredItems.length === 0 ? (
        <EmptyState
          variant="menu"
          title="Belum ada produk di daftar ini"
          description="Tambahkan produk kelontong pertama Anda atau ubah filter pencarian."
          action={
            <Button type="button" onClick={openCreateDialog}>
              <Plus className="h-4 w-4" />
              Tambah Produk Baru
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead className="hidden md:table-cell">Kategori</TableHead>
                  <TableHead>Harga</TableHead>
                  <TableHead>Status Kurasi</TableHead>
                  <TableHead>Stok</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-start gap-3 min-w-[220px]">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-cream-200">
                          <SafeImage
                            src={item.image_url}
                            alt={item.name}
                            fill
                            sizes="64px"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="font-heading text-sm font-bold text-forest-900">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2 max-w-xs">
                            {item.description}
                          </p>
                          {item.approval_status === "rejected" &&
                            item.rejection_reason && (
                              <div className="mt-1.5 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-2.5 py-1.5 text-[11px] text-brand-danger">
                                <strong>Alasan ditolak:</strong>{" "}
                                {item.rejection_reason}
                              </div>
                            )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="secondary">
                        {(item.category_id &&
                          categoryNameById.get(item.category_id)) ||
                          "Umum"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold whitespace-nowrap">
                      {formatRupiah(item.price)}
                    </TableCell>
                    <TableCell>
                      <ApprovalStatusBadge status={item.approval_status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={item.is_available}
                          onCheckedChange={(checked) =>
                            handleToggleStock(item, checked)
                          }
                          aria-label={`Ubah ketersediaan stok ${item.name}`}
                        />
                        <span className="text-xs text-muted-foreground hidden sm:inline">
                          {item.is_available ? "Tersedia" : "Habis"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {item.approval_status === "rejected" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="accent"
                            onClick={() => openEditDialog(item)}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Ajukan Ulang
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEditDialog(item)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Hapus ${item.name}`}
                          onClick={() => setDeletingItem(item)}
                          className="text-brand-danger hover:bg-brand-danger/10 hover:text-brand-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Add / Edit / Resubmit Product Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? editingItem.approval_status === "rejected"
                  ? "Perbaiki & Ajukan Ulang Produk"
                  : "Edit Produk & Foto"
                : "Tambah Produk Kelontong Baru"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi nama, harga, deskripsi, dan unggah foto produk yang jelas.
            </DialogDescription>
          </DialogHeader>

          {editingItem?.approval_status === "approved" && (
            <div className="rounded-xl border border-brand-warning/30 bg-brand-warning/10 p-3 text-xs text-[#7A5614]">
              Perhatian: mengubah nama, harga, deskripsi, atau foto pada produk
              yang sudah disetujui akan mengirim produk ini untuk ditinjau ulang
              oleh admin.
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-brand-danger/30 bg-brand-danger/10 p-3 text-xs text-brand-danger"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSaveProduct} className="space-y-4">
            {/* Photo Uploader + Preset Picker */}
            <div className="space-y-2.5">
              <Label>Foto Produk</Label>
              <div className="grid gap-3 sm:grid-cols-[112px_minmax(0,1fr)] items-start">
                <div className="relative aspect-square w-[112px] max-w-full overflow-hidden rounded-xl border border-border bg-cream-200">
                  {imagePreview.startsWith("data:") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Pratinjau foto produk"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <SafeImage
                      src={imagePreview}
                      alt="Pratinjau foto produk"
                      fill
                      sizes="112px"
                    />
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <label
                    htmlFor="product-photo-upload"
                    className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-olive-600/40 bg-cream-100/80 px-3 text-xs font-semibold text-forest-900 hover:bg-cream-200 transition-colors"
                  >
                    <Upload className="h-4 w-4 text-olive-600" />
                    {imageFile
                      ? `Ganti File (${imageFile.name})`
                      : "Unggah Foto Produk dari Perangkat"}
                    <input
                      id="product-photo-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProductFileChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-muted-foreground">
                    Format JPG, PNG, atau WebP (maks. 5 MB), atau pilih contoh
                    foto kelontong di bawah:
                  </p>
                </div>
              </div>

              {/* Quick Grocery Photo Presets */}
              <div className="grid grid-cols-4 gap-2 pt-1 sm:grid-cols-8">
                {PRODUCT_PHOTO_PRESETS.map((preset) => {
                  const selected = !imageFile && imageUrl === preset.src;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePickPreset(preset.src)}
                      className={`group min-w-0 flex flex-col items-center gap-1 rounded-xl p-1 border transition-colors ${
                        selected
                          ? "border-olive-600 bg-cream-300/70"
                          : "border-transparent hover:bg-cream-200"
                      }`}
                    >
                      <div className="relative aspect-square w-full max-w-14 overflow-hidden rounded-lg">
                        <SafeImage
                          src={preset.src}
                          alt={preset.label}
                          fill
                          sizes="48px"
                        />
                      </div>
                      <span className="w-full truncate text-center text-[10px] font-medium text-forest-900">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Nama Produk</Label>
              <Input
                id="prod-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Beras Pulen Premium 5 kg"
                required
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prod-category">Kategori</Label>
                <select
                  id="prod-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-forest-900 shadow-brand-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-600"
                >
                  <option value="">Umum</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-price">Harga (Rp)</Label>
                <Input
                  id="prod-price"
                  type="number"
                  min={500}
                  step={500}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Contoh: 18500"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-desc">Deskripsi Produk</Label>
              <Textarea
                id="prod-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan ukuran kemasan, berat bersih, atau varian produk..."
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditorOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-4 w-4" />
                    {editingItem ? "Simpan Perubahan" : "Ajukan Produk"}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Product Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus Produk Ini?</DialogTitle>
            <DialogDescription>
              Produk <strong>{deletingItem?.name}</strong> akan dihapus permanen
              dari katalog toko Anda. Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingItem(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Ya, Hapus Produk
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Add Category Dialog */}
      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Tambah Kategori Produk</DialogTitle>
            <DialogDescription>
              Kelompokkan barang kelontong agar pelanggan lebih mudah mencari.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-cat-name">Nama Kategori</Label>
              <Input
                id="new-cat-name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Contoh: Bumbu Dapur"
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCategoryDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={addingCategory}>
                {addingCategory ? "Menyimpan..." : "Simpan Kategori"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

