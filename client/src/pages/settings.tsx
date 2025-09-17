import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSettingSchema, type Setting, type InsertSetting } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, Settings as SettingsIcon } from "lucide-react";
import raiLogoUrl from "@assets/rai-logo.png_1758145067014.png";

export default function Settings() {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const { toast } = useToast();

  const { data: settings } = useQuery<Setting[]>({
    queryKey: ["/api/settings"],
  });

  const settingMutation = useMutation({
    mutationFn: async (data: InsertSetting) => {
      return apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      form.reset();
      toast({
        title: "Success",
        description: "Settings updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const form = useForm<InsertSetting>({
    resolver: zodResolver(insertSettingSchema),
    defaultValues: {
      key: "",
      value: "",
    },
  });

  const onSubmit = (data: InsertSetting) => {
    settingMutation.mutate(data);
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveLogoSetting = () => {
    if (logoPreview) {
      settingMutation.mutate({
        key: "logo_url",
        value: logoPreview
      });
      setLogoFile(null);
      setLogoPreview("");
    }
  };

  const updateBrandingName = (newName: string) => {
    settingMutation.mutate({
      key: "branding_name",
      value: newName
    });
  };

  const currentLogo = settings?.find(s => s.key === "logo_url")?.value || raiLogoUrl;
  const currentBrandingName = settings?.find(s => s.key === "branding_name")?.value || "Rai Services";

  return (
    <div className="space-y-4" data-testid="settings-page">
      <h1 className="text-3xl font-bold">Settings</h1>
      
      {/* Logo Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Company Logo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 border rounded-lg overflow-hidden bg-muted flex items-center justify-center">
              {currentLogo ? (
                <img 
                  src={currentLogo} 
                  alt="Current Logo" 
                  className="w-full h-full object-cover"
                  data-testid="img-current-logo"
                />
              ) : (
                <SettingsIcon className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo-upload">Upload New Logo</Label>
              <Input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                data-testid="input-logo-upload"
              />
            </div>
          </div>
          
          {logoPreview && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="w-20 h-20 border rounded-lg overflow-hidden">
                <img 
                  src={logoPreview} 
                  alt="Logo Preview" 
                  className="w-full h-full object-cover"
                  data-testid="img-logo-preview"
                />
              </div>
              <Button onClick={saveLogoSetting} disabled={settingMutation.isPending} data-testid="button-save-logo">
                {settingMutation.isPending ? "Saving..." : "Save Logo"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Branding Section */}
      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Current Company Name</Label>
              <div className="text-lg font-semibold" data-testid="text-current-branding-name">
                {currentBrandingName}
              </div>
            </div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="key"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Setting Key</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="e.g., branding_name"
                          data-testid="input-setting-key" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Setting Value</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="e.g., My Company Name"
                          data-testid="input-setting-value" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={settingMutation.isPending} data-testid="button-save-setting">
                  {settingMutation.isPending ? "Saving..." : "Save Setting"}
                </Button>
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>

      {/* Current Settings Display */}
      {settings && settings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Current Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {settings.map((setting) => (
                <div key={setting.id} className="flex justify-between items-center p-2 border rounded">
                  <span className="font-medium">{setting.key}</span>
                  <span className="text-muted-foreground">{setting.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}