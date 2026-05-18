import React, { useState, useRef } from "react";
import { supabase } from "@/api/supabaseClient";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X, Loader2, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function EventPhotos({ event }) {
  const [uploading, setUploading] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [confirmPhotoIdx, setConfirmPhotoIdx] = useState(null);
  const fileRef = useRef();
  const queryClient = useQueryClient();

  const { data: photosData = [] } = useQuery({
    queryKey: ["event-photos", event?.id],
    queryFn: async () => {
      if (!event?.id) return [];
      const { data, error } = await supabase.from('event_photos').select('*').eq('event_id', event.id);
      if (error) throw error;
      return data;
    },
    enabled: !!event?.id
  });

  const photos = photosData.map(p => p.photo_url);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    let uploadedCount = 0;
    
    for (const file of files) {
      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${event.id}/${Math.random()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('event-photos')
          .upload(fileName, file);
          
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('event-photos')
          .getPublicUrl(fileName);

        const { error: dbError } = await supabase.from('event_photos').insert({
          event_id: event.id,
          photo_url: publicUrl
        });
        
        if (dbError) throw dbError;
        uploadedCount++;
      } catch (err) {
        console.error("Upload failed", err);
      }
    }
    
    queryClient.invalidateQueries({ queryKey: ["event-photos", event.id] });
    toast.success(`${uploadedCount} photo(s) uploaded`);
    setUploading(false);
    e.target.value = "";
  };

  const removePhoto = async (idx) => {
    const photoRecord = photosData[idx];
    if (!photoRecord) return;
    
    try {
      const { error: dbError } = await supabase.from('event_photos').delete().eq('id', photoRecord.id);
      if (dbError) throw dbError;
      
      const urlParts = photoRecord.photo_url.split('/event-photos/');
      if (urlParts.length > 1) {
        const path = urlParts[1];
        await supabase.storage.from('event-photos').remove([path]);
      }
      
      queryClient.invalidateQueries({ queryKey: ["event-photos", event.id] });
      toast.success("Photo removed");
    } catch (err) {
      toast.error("Failed to remove photo");
    }
    if (lightboxIdx !== null) setLightboxIdx(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-indigo-500" />
          <h3 className="font-semibold text-slate-900">Event Photos</h3>
          <span className="text-xs text-slate-400">({photos.length})</span>
        </div>
        <div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
          <Button
            size="sm"
            className="text-xs gap-1.5 text-white"
            style={{ background: "#2D2D8E" }}
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {uploading ? "Uploading..." : "Upload Photos"}
          </Button>
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="p-12 text-center">
          <Camera className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">No photos yet. Upload some!</p>
          <Button variant="outline" size="sm" className="mt-4 text-xs" onClick={() => fileRef.current?.click()}>
            <Upload className="w-3.5 h-3.5 mr-1" /> Upload Photos
          </Button>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-3 sm:grid-cols-4 gap-2">
          {photos.map((url, idx) => (
            <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-100">
              <img src={url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover cursor-pointer" onClick={() => setLightboxIdx(idx)} />
              <button
                onClick={() => setConfirmPhotoIdx(idx)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmPhotoIdx !== null}
        onClose={() => setConfirmPhotoIdx(null)}
        onConfirm={() => removePhoto(confirmPhotoIdx)}
        title="Delete Photo?"
        message="Are you sure you want to permanently remove this photo from the event gallery?"
        confirmLabel="Delete Photo"
        danger
      />

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxIdx(null)}>
          <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
            <img src={photos[lightboxIdx]} alt="Photo" className="max-w-full max-h-[80vh] rounded-lg object-contain" />
            <div className="absolute top-2 right-2 flex gap-2">
              <a href={photos[lightboxIdx]} download target="_blank" rel="noreferrer">
                <Button size="icon" variant="secondary" className="w-8 h-8"><Download className="w-4 h-4" /></Button>
              </a>
              <Button size="icon" variant="secondary" className="w-8 h-8" onClick={() => setLightboxIdx(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            {lightboxIdx > 0 && (
              <Button size="icon" variant="secondary" className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8" onClick={() => setLightboxIdx((i) => i - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
            )}
            {lightboxIdx < photos.length - 1 && (
              <Button size="icon" variant="secondary" className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8" onClick={() => setLightboxIdx((i) => i + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
            <p className="text-white text-xs text-center mt-2">{lightboxIdx + 1} / {photos.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}