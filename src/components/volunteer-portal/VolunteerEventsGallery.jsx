import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { Calendar, MapPin, Camera, X, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function VolunteerEventsGallery() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data: eventsData, error: eError } = await supabase.from('events').select('*').order('event_date', { ascending: false });
      if (eError) throw eError;
      const { data: photosData, error: pError } = await supabase.from('event_photos').select('*');
      if (pError) throw pError;
      const photosByEventId = {};
      for (const p of photosData) {
        if (!photosByEventId[p.event_id]) photosByEventId[p.event_id] = [];
        photosByEventId[p.event_id].push(p.photo_url);
      }
      return eventsData.map(e => ({ ...e, photos: photosByEventId[e.id] || [] }));
    },
  });

  const openLightbox = (photos, idx) => {
    setLightboxPhoto(photos);
    setLightboxIdx(idx);
  };

  const closeLightbox = () => setLightboxPhoto(null);

  const prevPhoto = () => setLightboxIdx((i) => Math.max(0, i - 1));
  const nextPhoto = () => setLightboxIdx((i) => Math.min(lightboxPhoto.length - 1, i + 1));

  if (selectedEvent) {
    const photos = selectedEvent.photos || [];
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setSelectedEvent(null)}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <h3 className="font-bold text-slate-900">{selectedEvent.event_name}</h3>
            {selectedEvent.event_date && (
              <p className="text-xs text-slate-400">{format(new Date(selectedEvent.event_date), "MMM d, yyyy")}</p>
            )}
          </div>
        </div>

        {photos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
            <Camera className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No photos uploaded for this event yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {photos.map((url, idx) => (
              <button key={idx} onClick={() => openLightbox(photos, idx)} className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <img src={url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Lightbox */}
        {lightboxPhoto && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={closeLightbox}>
            <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
              <img src={lightboxPhoto[lightboxIdx]} alt="Photo" className="max-w-full max-h-[80vh] rounded-lg object-contain" />
              <div className="absolute top-2 right-2 flex gap-2">
                <a href={lightboxPhoto[lightboxIdx]} download target="_blank" rel="noreferrer">
                  <Button size="icon" variant="secondary" className="w-8 h-8">
                    <Download className="w-4 h-4" />
                  </Button>
                </a>
                <Button size="icon" variant="secondary" className="w-8 h-8" onClick={closeLightbox}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              {lightboxIdx > 0 && (
                <Button size="icon" variant="secondary" className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8" onClick={prevPhoto}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              )}
              {lightboxIdx < lightboxPhoto.length - 1 && (
                <Button size="icon" variant="secondary" className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8" onClick={nextPhoto}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
              <p className="text-white text-xs text-center mt-2">{lightboxIdx + 1} / {lightboxPhoto.length}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Events & Photos</h3>
        <p className="text-xs text-slate-400 mt-0.5">Tap an event to view photos</p>
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {events.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
              <Camera className="w-8 h-8 text-slate-200 mx-auto mb-3" />
              <p className="font-medium text-slate-500 text-sm">No events yet</p>
              <p className="text-xs text-slate-400 mt-1">Events and their photos will appear here once created.</p>
            </div>
          )}
          {events.map((event) => {
            const photoCount = (event.photos || []).length;
            return (
              <button
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-left hover:shadow-md transition-shadow flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#EEF0FF" }}>
                  <Camera className="w-5 h-5" style={{ color: "#2D2D8E" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate">{event.event_name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    {event.event_date && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(event.event_date), "MMM d, yyyy")}
                      </span>
                    )}
                    {event.event_location && (
                      <span className="flex items-center gap-1 text-xs text-slate-400 truncate">
                        <MapPin className="w-3 h-3" />{event.event_location}
                      </span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold" style={{ color: "#2D2D8E" }}>{photoCount}</p>
                  <p className="text-xs text-slate-400">photos</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}