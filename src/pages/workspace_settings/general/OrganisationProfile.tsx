import React, { useEffect, useState, useRef } from "react";
import { Copy } from "lucide-react";
import AlertMessage from "@/components/ui/custom/alert";
import PageTitle from "@/components/ui/custom/page-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PlaceholderLogo from "./../../../assets/images/ws_logo.png";
import {
  useGetOrganizationQuery,
  useUpdateOrganizationMutation,
} from "@/store/auth/organisationApiSlice";
import { Skeleton } from "@/components/ui/skeleton";
import { handleError } from "@/utils/shared.utils";
import { MdOutlineUpload } from "react-icons/md";
import DeleteButton from "@/components/ui/custom/delete-button";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import SubmitButton from "@/components/ui/custom/submit-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { postFormDataRequest, deleteRequest } from "@/utils/api-functions";
import { toastApi } from "@/components/toast/ToastProvider";
import FieldLabel from "@/components/ui/custom/field-label";

const Organisationprofile: React.FC = () => {
  const [orgName, setOrgName] = useState("");
  const [slug, setSlug] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] =
    useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [tempLogoPreviewUrl, setTempLogoPreviewUrl] = useState<string | null>(
    null
  );
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isDeletingLogo, setIsDeletingLogo] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    data: organizationData,
    isLoading,
    error,
    refetch,
  } = useGetOrganizationQuery();

  const [updateOrganization, { isLoading: isUpdating }] =
    useUpdateOrganizationMutation();

  useEffect(() => {
    if (organizationData?.data) {
      const org = organizationData.data;
      setOrgName(org.name || "");
      setSlug(org.domain_name || "");
      setLogoPreview(org.logo_url || PlaceholderLogo);
    }
  }, [organizationData]);

  useEffect(() => {
    if (organizationData?.data) {
      setIsDirty(orgName.trim() !== organizationData.data.name);
    }
  }, [orgName, organizationData]);

  useEffect(() => {
    if (error) {
      handleError(error);
    }
  }, [error]);

  const handleOpenFileDialog = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const maxFileSize = 5 * 1024 * 1024;

    if (!file.type.startsWith("image/")) {
      toastApi.error("Please select an image file.");
      return;
    }

    if (file.size > maxFileSize) {
      toastApi.error("File size must be less than 5MB.");
      return;
    }

    setLogoFile(file);
    setTempLogoPreviewUrl(URL.createObjectURL(file));
    setIsUploadDialogOpen(true);
  };

  const handleConfirmUpload = async () => {
    if (!logoFile) return;

    const formData = new FormData();
    formData.append("file", logoFile);

    try {
      setIsUploadingLogo(true);
      const url = "/organization-profile/logo/upload";
      const response = await postFormDataRequest(url, formData);

      if (response.success) {
        toastApi.success("Logo uploaded successfully!");
        setLogoPreview(tempLogoPreviewUrl);
        refetch();
        setIsUploadDialogOpen(false);
        if (tempLogoPreviewUrl) {
          URL.revokeObjectURL(tempLogoPreviewUrl);
        }
        setLogoFile(null);
        setTempLogoPreviewUrl(null);
      } else {
        setIsUploadingLogo(false);
        handleError(response?.error);
      }
    } catch (err) {
      handleError(err);
    } finally {
    }
  };

  const handleUploadDialogClose = (open: boolean) => {
    if (!open) {
      setIsUploadDialogOpen(false);
      if (tempLogoPreviewUrl) {
        URL.revokeObjectURL(tempLogoPreviewUrl);
      }
      setLogoFile(null);
      setTempLogoPreviewUrl(null);
    }
  };

  const handleDeleteLogo = async () => {
    try {
      setIsDeletingLogo(true);
      const url = "/organization-profile/logo/delete";
      await deleteRequest(url);
      toastApi.success("Logo deleted successfully!");
      setLogoPreview(PlaceholderLogo);
      refetch();
      setIsDeleteConfirmModalOpen(false);
    } catch (err) {
      handleError(err);
    } finally {
      setIsDeletingLogo(false);
    }
  };

  const handleCopySlug = () => {
    if (!slug) return;
    const fullUrl = `https://${slug}.sentinelgroup.in`;
    navigator.clipboard
      .writeText(fullUrl)
      .then(() => toastApi.success("Slug copied to clipboard!"))
      .catch(handleError);
  };

  const handleSaveChanges = async () => {
    if (!isDirty || isUpdating) return;
    try {
      const response = await updateOrganization({
        name: orgName.trim(),
      }).unwrap();
      toastApi.success(
        response.message || "Organization name updated successfully!"
      );
    } catch (err) {
      handleError(err);
    }
  };

  const handleImageError = (
    e: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    if (e.currentTarget.src !== PlaceholderLogo) {
      e.currentTarget.onerror = null;
      e.currentTarget.src = PlaceholderLogo;
    }
  };

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <div>
        <PageTitle>Organisation Profile</PageTitle>
        <AlertMessage className="mt-2">
          Change the settings for your current workspace
        </AlertMessage>

        {isLoading ? (
          <div className="pt-4">
            <div className="flex flex-col sm:flex-row items-start gap-6 mb-4">
              <Skeleton className="flex-shrink-0 p-4 w-full lg:w-[250px] h-30 border rounded-md" />
              <div className="flex-grow space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-9 w-9" />
                </div>
              </div>
            </div>
            <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="pt-4">
              <div className="flex flex-col sm:flex-row items-start gap-6 mb-4">
                <div className="flex-shrink-0 p-4 w-full lg:w-[250px] h-30 border rounded-md flex items-center justify-center overflow-hidden">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Organisation Logo Preview"
                      className="h-full w-full object-contain"
                      onError={handleImageError}
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      No Logo
                    </span>
                  )}
                </div>

                <div className="flex-grow space-y-1">
                  <Paragraph>Organisation Logo</Paragraph>
                  <div className="text-sm text-muted"></div>
                  <SmallText variant="muted">
                    This logo will appear on the tool bar for all users.
                  </SmallText>
                  <SmallText variant="error" className="my-2">
                    Preferred Image Size: 240px x 240px @ 72 DPI. Maximum size
                    of 5MB.
                  </SmallText>
                  <div className="flex items-center gap-2">
                    <Button onClick={handleOpenFileDialog}>
                      <MdOutlineUpload className="h-4 w-4" /> Upload Logo
                    </Button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      className="hidden"
                      accept="image/*"
                    />
                    {logoPreview && logoPreview !== PlaceholderLogo && (
                      <DeleteButton
                        onClick={() => setIsDeleteConfirmModalOpen(true)}
                        isDeleting={isDeletingLogo}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <FieldLabel htmlFor="orgName">
                    Organisation Name{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Input
                    id="orgName"
                    placeholder="Enter Organisation Name"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                    disabled={isUpdating}
                  />
                </div>

                <div>
                  <FieldLabel htmlFor="slug">Slug</FieldLabel>
                  <div className="relative flex items-stretch">
                    <Input
                      id="slug"
                      value={slug}
                      readOnly
                      disabled={true}
                      className="border-r-none rounded-r-none"
                    />
                    <Input
                      id="slug"
                      value=".sentinelgroup.in"
                      readOnly
                      disabled={true}
                      className="border-l-none rounded-l-none"
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={handleCopySlug}
                      disabled={!slug}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground"
                      aria-label="Copy full URL"
                    >
                      <Copy className="h-4 w-4" />
                      <span className="sr-only">Copy full URL</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end border-t pt-4">
              <SubmitButton
                onClick={handleSaveChanges}
                disabled={!isDirty || isUpdating}
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </SubmitButton>
            </div>
          </>
        )}

        {error && !isLoading && (
          <div className="text-center text-red-500 mt-4">
            Error loading organization profile. Please try again.
          </div>
        )}
      </div>

      <Dialog open={isUploadDialogOpen} onOpenChange={handleUploadDialogClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Logo Upload</DialogTitle>
            <DialogDescription>
              A preview of the selected logo is shown below. Click "Confirm
              Upload" to save it.
            </DialogDescription>
          </DialogHeader>
          <div className="p-4">
            {tempLogoPreviewUrl && (
              <div className="w-full h-48 border rounded-md flex items-center justify-center overflow-hidden bg-gray-50">
                <img
                  src={tempLogoPreviewUrl}
                  alt="Logo Preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
            <SmallText variant="muted" className="mt-4 text-center">
              File Name: {logoFile?.name}
            </SmallText>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleUploadDialogClose(false)}
              disabled={isUploadingLogo}
            >
              Cancel
            </Button>
            <SubmitButton
              onClick={handleConfirmUpload}
              disabled={isUploadingLogo || !logoFile}
            >
              {isUploadingLogo ? "Uploading..." : "Confirm Upload"}
            </SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={isDeleteConfirmModalOpen}
        onOpenChange={setIsDeleteConfirmModalOpen}
        title="Confirm Logo Deletion"
        description="Are you sure you want to delete the organization logo? This action cannot be undone."
        onConfirm={handleDeleteLogo}
        onCancel={() => setIsDeleteConfirmModalOpen(false)}
        isConfirming={isDeletingLogo}
      />
    </div>
  );
};

export default Organisationprofile;
