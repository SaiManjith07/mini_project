import { toast } from '@/hooks/use-toast';

// Enhanced notification system
export class NotificationService {
  // Success notifications
  static success(title: string, description?: string, action?: { label: string; onClick: () => void }) {
    toast({
      title,
      description,
      variant: "default",
    });
  }

  // Error notifications
  static error(title: string, description?: string, action?: { label: string; onClick: () => void }) {
    toast({
      title,
      description,
      variant: "destructive",
    });
  }

  // Warning notifications
  static warning(title: string, description?: string) {
    toast({
      title,
      description,
      variant: "destructive", // Using destructive for warnings
    });
  }

  // Info notifications
  static info(title: string, description?: string) {
    toast({
      title,
      description,
    });
  }

  // Data operation notifications
  static dataSaved(entity: string) {
    this.success(`${entity} saved successfully`, "Your changes have been saved.");
  }

  static dataUpdated(entity: string) {
    this.success(`${entity} updated successfully`, "Your changes have been applied.");
  }

  static dataDeleted(entity: string) {
    this.success(`${entity} deleted successfully`, "The item has been removed.");
  }

  static dataUploaded(count: number, entity: string) {
    this.success(
      `${count} ${entity} records uploaded`,
      "All records have been processed successfully."
    );
  }

  // Validation notifications
  static validationError(errors: string[]) {
    this.error(
      "Validation failed",
      errors.length === 1 ? errors[0] : `${errors.length} validation errors found`
    );
  }

  // Network error notifications
  static networkError() {
    this.error(
      "Connection failed",
      "Please check your internet connection and try again."
    );
  }

  // Authentication notifications
  static authRequired() {
    this.warning(
      "Authentication required",
      "Please log in to continue."
    );
  }

  static authExpired() {
    this.warning(
      "Session expired",
      "Please log in again to continue."
    );
  }

  // Business logic notifications
  static lowStock(productName: string, currentQuantity: number, minQuantity: number) {
    this.warning(
      "Low stock alert",
      `${productName} is running low (${currentQuantity}/${minQuantity})`
    );
  }

  static insufficientStock(productName: string, requested: number, available: number) {
    this.error(
      "Insufficient stock",
      `Cannot sell ${requested} units of ${productName}. Only ${available} units available.`
    );
  }

  static profitWarning(productName: string, profitMargin: number) {
    this.warning(
      "Low profit margin",
      `${productName} has a profit margin of ${(profitMargin || 0).toFixed(1)}%. Consider reviewing pricing.`
    );
  }

  // File operation notifications
  static fileUploaded(fileName: string) {
    this.success(
      "File uploaded",
      `${fileName} has been processed successfully.`
    );
  }

  static fileUploadFailed(fileName: string, reason: string) {
    this.error(
      "Upload failed",
      `Failed to upload ${fileName}: ${reason}`
    );
  }

  static invalidFileFormat() {
    this.error(
      "Invalid file format",
      "Please upload a CSV or Excel file with the correct format."
    );
  }

  // System notifications
  static systemMaintenance() {
    this.info(
      "System maintenance",
      "The system will be under maintenance from 2:00 AM to 4:00 AM UTC."
    );
  }

  static featureComingSoon(feature: string) {
    this.info(
      "Coming soon",
      `${feature} feature is currently in development and will be available soon.`
    );
  }

  // Confirmation notifications
  static confirmAction(
    title: string,
    description: string,
    onConfirm: () => void,
    onCancel?: () => void
  ) {
    toast({
      title,
      description,
    });
  }
}

// Usage examples:
// NotificationService.dataSaved("Inventory item");
// NotificationService.lowStock("Laptop Pro", 5, 10);
// NotificationService.confirmAction("Delete item", "This action cannot be undone", () => deleteItem());
