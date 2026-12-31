// SPDX-License-Identifier: MIT

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Image,
  ImagePlus,
  Instagram,
  LoaderCircle,
  LogOut,
  MessageCircle,
  Save,
  Sparkles,
  Plus,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import './SocialAgentPages.css';

type BoostReminder = {
  postId: string;
  mediaId: string;
  mediaType: 'IMAGE' | 'REELS';
  publishedAt: string;
  url: string;
};

type Settings = {
  connected: boolean;
  username: string | null;
  imageUrls: string[];
  time: string;
  scheduleTimes: string[];
  schedulePosts: ScheduledPost[];
  dailyImageGeneration: boolean;
  lastGenerationDate: string | null;
  generationStatus: string;
  generationMessage: string | null;
  generatedImages: Array<{ postId: string; url: string }>;
  uploadedMediaCount: number;
  timeZone: string;
  prompt: string;
  enabled: boolean;
  lastAttemptDate: string | null;
  lastStatus: string;
  lastMessage: string | null;
  lastMediaId: string | null;
  boostReminder: BoostReminder | null;
  boostReminders: BoostReminder[];
};

type ScheduledPost = {
  id: string;
  time: string;
  date: string | null;
  mediaUrl: string;
  mediaType: 'IMAGE' | 'REELS';
  imageUrl: string;
  title: string;
  description: string;
  hashtags: string;
  altText: string;
  boostAfterPublish: boolean;
  caption: string;
  imagePrompt: string;
};

type Draft = {
  imageUrl: string;
  caption: string;
  mediaType: 'IMAGE' | 'REELS';
  altText: string;
};

const SITE_BASE_URL = import.meta.env.BASE_URL;
const API_URL =
  import.meta.env.VITE_INSTAGRAM_WORKER_URL?.trim().replace(/\/+$/, '') ||
  'https://eco-instagram-automation.simoouahbi-483.workers.dev';
const SESSION_STORAGE = 'eco-instagram-session-v1';
const MAX_UPLOADS = 10;
const MAX_IMAGE_BYTES = 7 * 1024 * 1024;
const MAX_SOURCE_IMAGE_BYTES = 50 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

function publicImageHref(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function mediaTypeForUrl(value: string): 'IMAGE' | 'REELS' {
  try {
    return /\.(?:mp4|mov)$/i.test(new URL(value).pathname) ? 'REELS' : 'IMAGE';
  } catch {
    return 'IMAGE';
  }
}

async function canvasJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', quality),
  );
  if (!blob) throw new Error('This browser could not convert the selected image to JPEG.');
  return blob;
}

async function instagramUploadFile(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mimeType = file.type.toLowerCase();
  const mediaType = ['mp4', 'mov'].includes(extension) ? 'REELS' : 'IMAGE';

  if (mediaType === 'REELS') {
    const expectedMimeType = extension === 'mov' ? 'video/quicktime' : 'video/mp4';
    if (mimeType && mimeType !== expectedMimeType) {
      throw new Error(`${file.name} must be a valid ${extension.toUpperCase()} video file.`);
    }
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error(`${file.name} is larger than the 50 MB video upload limit.`);
    }
    return { body: file, mimeType: expectedMimeType, mediaType };
  }

  if (extension === 'jpg' || extension === 'jpeg' || mimeType === 'image/jpeg') {
    if (mimeType && mimeType !== 'image/jpeg') {
      throw new Error(`${file.name} must be a JPEG image.`);
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`${file.name} is larger than the 7 MB JPEG upload limit.`);
    }
    return { body: file, mimeType: 'image/jpeg', mediaType };
  }

  if (
    (extension === 'png' && (!mimeType || mimeType === 'image/png')) ||
    (extension === 'webp' && (!mimeType || mimeType === 'image/webp'))
  ) {
    if (file.size > MAX_SOURCE_IMAGE_BYTES) {
      throw new Error(`${file.name} is larger than the 50 MB source image limit.`);
    }
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('This browser could not prepare the selected image.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.9, 0.82, 0.74, 0.66]) {
        const jpeg = await canvasJpeg(canvas, quality);
        if (jpeg.size <= MAX_IMAGE_BYTES) {
          return { body: jpeg, mimeType: 'image/jpeg', mediaType: 'IMAGE' as const };
        }
      }
      throw new Error(`${file.name} could not be compressed below the 7 MB JPEG limit.`);
    } finally {
      bitmap.close();
    }
  }

  throw new Error(
    `${file.name} is not supported. Choose JPEG, PNG, WebP, MP4, or MOV. MP3 audio is not publishable.`,
  );
}

const DEFAULT_PROMPT = [
  'Write one original Instagram caption. Keep it clear, useful, and natural.',
  'Do not claim to see image details that are not available in the URL.',
  'Avoid unsupported claims and excessive hashtags.',
].join(' ');
const DEFAULT_POST_TIMES = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];
const DEFAULT_IMAGE_PROMPTS = [
  'A premium AI developer board with glowing cyan circuit traces on a deep navy studio background.',
  'A friendly original 3D ecosystem mascot with expressive eyes, soft fur, and vivid cyan and lime accents.',
  'A compact edge-AI computer rendered as a cinematic, high-end hardware product photo.',
  'A miniature smart-home hub with elegant white surfaces and subtle cyan lighting.',
  'A dramatic close-up of a modern computer chip with luminous blue and green circuitry.',
  'A polished IoT gateway with antennae, realistic materials, and soft neon rim lighting.',
  'A playful 3D robot assistant in a clean futuristic studio, with bright blue and lime details.',
  'A secure cloud server appliance with cinematic lighting and a dark navy background.',
  'A vibrant maker education kit with a small circuit board and colorful components.',
  'A futuristic technology marketplace scene featuring several original miniature AI devices.',
];
const createDefaultSchedulePosts = (): ScheduledPost[] =>
  DEFAULT_POST_TIMES.map((time, index) => ({
    id: `post-${index + 1}`,
    time,
    date: null,
    mediaUrl: '',
    mediaType: 'IMAGE',
    imageUrl: '',
    title: '',
    description: '',
    hashtags: '',
    altText: '',
    boostAfterPublish: false,
    caption: '',
    imagePrompt: DEFAULT_IMAGE_PROMPTS[index],
  }));
const EMPTY_SETTINGS: Settings = {
  connected: false,
  username: null,
  imageUrls: [],
  time: '09:00',
  scheduleTimes: DEFAULT_POST_TIMES,
  schedulePosts: createDefaultSchedulePosts(),
  dailyImageGeneration: true,
  lastGenerationDate: null,
  generationStatus: 'not_generated',
  generationMessage: null,
  generatedImages: [],
  uploadedMediaCount: 0,
  timeZone: 'Africa/Casablanca',
  prompt: DEFAULT_PROMPT,
  enabled: false,
  lastAttemptDate: null,
  lastStatus: 'not_configured',
  lastMessage: null,
  lastMediaId: null,
  boostReminder: null,
  boostReminders: [],
};

type ScheduleTimePickerProps = {
  value: string;
  postNumber: number;
  disabled: boolean;
  onChange: (value: string) => void;
};

function scheduleTimeParts(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return {
    hour: hours % 12 || 12,
    minute: minutes,
    period: hours >= 12 ? ('PM' as const) : ('AM' as const),
  };
}

function formatScheduleTime(value: string) {
  const parts = scheduleTimeParts(value);
  return `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')} ${parts.period}`;
}

function scheduleTimeValue(hour: number, minute: number, period: 'AM' | 'PM') {
  const hours = (hour % 12) + (period === 'PM' ? 12 : 0);
  return `${String(hours).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function ScheduleTimePicker({ value, postNumber, disabled, onChange }: ScheduleTimePickerProps) {
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const parts = scheduleTimeParts(value);
  const displayValue = formatScheduleTime(value);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const updateTime = (
    hour = parts.hour,
    minute = parts.minute,
    period: 'AM' | 'PM' = parts.period,
  ) => onChange(scheduleTimeValue(hour, minute, period));

  return (
    <div className="instagram-time-picker" ref={pickerRef}>
      <button
        className="instagram-time-trigger"
        type="button"
        aria-label={`Publish time for post ${postNumber}: ${displayValue}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        disabled={disabled}
      >
        <strong>{displayValue}</strong>
        <span>Choose hour, minute, and period</span>
      </button>
      {open && (
        <div
          className="instagram-time-popover"
          role="dialog"
          aria-label={`Choose publish time for post ${postNumber}`}
        >
          <div className="instagram-time-columns">
            <div className="instagram-time-column" data-kind="hour" role="group" aria-label="Hour">
              <span>HOUR</span>
              <div className="instagram-time-options">
                {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) => (
                  <button
                    type="button"
                    key={hour}
                    aria-pressed={parts.hour === hour}
                    onClick={() => updateTime(hour)}
                  >
                    {String(hour).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="instagram-time-column"
              data-kind="minute"
              role="group"
              aria-label="Minute"
            >
              <span>MINUTE · 00–59</span>
              <div className="instagram-time-options">
                {Array.from({ length: 60 }, (_, minute) => minute).map((minute) => (
                  <button
                    type="button"
                    key={minute}
                    aria-pressed={parts.minute === minute}
                    onClick={() => updateTime(parts.hour, minute)}
                  >
                    {String(minute).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="instagram-time-column"
              data-kind="period"
              role="group"
              aria-label="AM or PM"
            >
              <span>PERIOD</span>
              <div className="instagram-time-options">
                {(['AM', 'PM'] as const).map((period) => (
                  <button
                    type="button"
                    key={period}
                    aria-pressed={parts.period === period}
                    onClick={() => updateTime(parts.hour, parts.minute, period)}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button className="instagram-time-done" type="button" onClick={() => setOpen(false)}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}

async function apiRequest<T>(
  path: string,
  sessionToken: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  if (!API_URL)
    throw new Error('The Instagram Worker URL is not configured in the GitHub Pages build.');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (sessionToken) headers.Authorization = `Bearer ${sessionToken}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : `The Instagram service returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return payload as T;
}

export default function InstagramAutomationPage() {
  const [sessionToken, setSessionToken] = useState('');
  const [settings, setSettings] = useState<Settings>(EMPTY_SETTINGS);
  const [imageUrlsText, setImageUrlsText] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const imageFileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function loadSettings(token: string) {
    setBusy(true);
    setError('');
    try {
      const current = await apiRequest<Settings>('/api/instagram/status', token);
      const schedulePosts = Array.isArray(current.schedulePosts) ? current.schedulePosts : [];
      const scheduleTimes = schedulePosts.map(({ time }) => time);
      setSettings({
        ...current,
        schedulePosts,
        scheduleTimes,
        time: scheduleTimes[0] ?? current.time,
        dailyImageGeneration: current.dailyImageGeneration !== false,
        generatedImages: current.generatedImages ?? [],
        boostReminder: current.boostReminder ?? null,
        boostReminders:
          current.boostReminders ?? (current.boostReminder ? [current.boostReminder] : []),
      });
      setImageUrlsText(current.imageUrls.join('\n'));
      setSelectedImageUrl((selected) => selected || current.imageUrls[0] || '');
      setLoaded(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to load Instagram settings.',
      );
      setLoaded(true);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const callbackSession = new URLSearchParams(window.location.hash.slice(1)).get(
      'instagram-session',
    );
    const savedSession = callbackSession ?? window.sessionStorage.getItem(SESSION_STORAGE) ?? '';
    if (callbackSession) window.sessionStorage.setItem(SESSION_STORAGE, callbackSession);
    const result = params.get('instagram');
    if (result === 'connected') {
      setNotice(
        'Instagram connected. Add public image URLs and review a caption before publishing.',
      );
      window.history.replaceState(null, '', window.location.pathname);
    } else if (result) {
      setError(
        `Instagram connection did not finish (${result}). Check the Worker logs and try again.`,
      );
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (savedSession) {
      setSessionToken(savedSession);
      void loadSettings(savedSession);
    }
  }, []);

  async function connectInstagram() {
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest<{ authorizationUrl: string }>(
        `/api/instagram/oauth/start?return_path=${encodeURIComponent(window.location.pathname)}`,
        '',
        { method: 'POST' },
      );
      window.location.assign(result.authorizationUrl);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to start Instagram authorization.',
      );
      setBusy(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const imageUrls = imageUrlsText
        .split(/\r?\n/)
        .map((value) => value.trim())
        .filter(Boolean);
      const saved = await apiRequest<Settings>('/api/instagram/settings', sessionToken, {
        method: 'PUT',
        body: {
          imageUrls,
          time: settings.schedulePosts[0]?.time ?? settings.time,
          scheduleTimes: settings.schedulePosts.map(({ time }) => time),
          schedulePosts: settings.schedulePosts,
          timeZone: settings.timeZone,
          prompt: settings.prompt,
          enabled: settings.enabled,
          dailyImageGeneration: settings.dailyImageGeneration,
        },
      });
      setSettings(saved);
      setImageUrlsText(saved.imageUrls.join('\n'));
      setSelectedImageUrl((selected) =>
        saved.imageUrls.includes(selected) ? selected : (saved.imageUrls[0] ?? ''),
      );
      setNotice(
        saved.enabled
          ? `Instagram publishing is enabled for ${saved.schedulePosts.length} scheduled post slot${saved.schedulePosts.length === 1 ? '' : 's'}.`
          : 'Settings saved. Scheduled publishing remains paused.',
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to save Instagram settings.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function uploadMediaFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;

    const remainingUploads = Math.max(0, MAX_UPLOADS - settings.uploadedMediaCount);
    if (files.length > remainingUploads) {
      setError(
        `You can upload ${remainingUploads} more media file${remainingUploads === 1 ? '' : 's'}. Remove a hosted upload before selecting this batch.`,
      );
      return;
    }

    const currentUrls = imageUrlsText
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean);
    if (currentUrls.length + files.length > 30) {
      setError('The media library supports up to 30 items. Remove an item before adding more.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');
    setDraft(null);
    const uploadedUrls: string[] = [];
    let uploadedMediaCount = settings.uploadedMediaCount;
    try {
      for (const file of files) {
        const media = await instagramUploadFile(file);
        const response = await fetch(`${API_URL}/api/instagram/media`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${sessionToken}`,
            'Content-Type': media.mimeType,
          },
          body: media.body,
        });
        const payload: unknown = await response.json();
        if (!response.ok) {
          const message =
            typeof payload === 'object' &&
            payload !== null &&
            'error' in payload &&
            typeof payload.error === 'string'
              ? payload.error
              : `The Instagram service returned HTTP ${response.status}.`;
          throw new Error(message);
        }
        if (
          typeof payload !== 'object' ||
          payload === null ||
          !(
            ('mediaUrl' in payload && typeof payload.mediaUrl === 'string') ||
            ('imageUrl' in payload && typeof payload.imageUrl === 'string')
          ) ||
          !('uploadedMediaCount' in payload) ||
          typeof payload.uploadedMediaCount !== 'number'
        ) {
          throw new Error('The Instagram service did not return the uploaded media details.');
        }
        const url =
          'mediaUrl' in payload && typeof payload.mediaUrl === 'string'
            ? payload.mediaUrl
            : 'imageUrl' in payload && typeof payload.imageUrl === 'string'
              ? payload.imageUrl
              : null;
        if (!url) throw new Error('The Instagram service returned an invalid media URL.');
        uploadedUrls.push(url);
        uploadedMediaCount = payload.uploadedMediaCount;
      }

      if (uploadedUrls.length) {
        const nextUrls = [...currentUrls, ...uploadedUrls];
        setImageUrlsText(nextUrls.join('\n'));
        setSelectedImageUrl(uploadedUrls[0]);
        setSettings({ ...settings, uploadedMediaCount });
        setNotice(
          `${uploadedUrls.length} media file${uploadedUrls.length === 1 ? '' : 's'} uploaded. Save studio settings to keep them in your library.`,
        );
      }
    } catch (requestError) {
      if (uploadedUrls.length) {
        setImageUrlsText([...currentUrls, ...uploadedUrls].join('\n'));
        setSelectedImageUrl(uploadedUrls[0]);
        setSettings({ ...settings, uploadedMediaCount });
        setNotice(
          `${uploadedUrls.length} media file${uploadedUrls.length === 1 ? '' : 's'} uploaded before the error. Save studio settings to keep them in your library.`,
        );
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to upload the selected media.',
      );
    } finally {
      setBusy(false);
    }
  }

  function addSchedulePost() {
    if (settings.schedulePosts.length >= 10) return;
    const usedTimes = new Set(settings.schedulePosts.map(({ time }) => time));
    let nextTime = '';
    for (let offset = 0; offset < 24 * 60; offset += 1) {
      const minutes = (12 * 60 + offset) % (24 * 60);
      const candidate = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      if (!usedTimes.has(candidate)) {
        nextTime = candidate;
        break;
      }
    }
    if (!nextTime) return;
    const index = settings.schedulePosts.length;
    const schedulePosts = [
      ...settings.schedulePosts,
      {
        id: `post-${crypto.randomUUID()}`,
        time: nextTime,
        date: null,
        mediaUrl: '',
        mediaType: 'IMAGE' as const,
        imageUrl: '',
        title: '',
        description: '',
        hashtags: '',
        altText: '',
        boostAfterPublish: false,
        caption: '',
        imagePrompt: DEFAULT_IMAGE_PROMPTS[index % DEFAULT_IMAGE_PROMPTS.length],
      },
    ].sort((first, second) => first.time.localeCompare(second.time));
    setSettings({
      ...settings,
      schedulePosts,
      scheduleTimes: schedulePosts.map(({ time }) => time),
      time: schedulePosts[0].time,
    });
  }

  function updateScheduledPost(index: number, update: Partial<ScheduledPost>) {
    const schedulePosts = settings.schedulePosts.map((post, itemIndex) =>
      itemIndex === index ? { ...post, ...update } : post,
    );
    setSettings({
      ...settings,
      schedulePosts,
      scheduleTimes: schedulePosts.map(({ time }) => time),
      time: [...schedulePosts].sort((first, second) => first.time.localeCompare(second.time))[0]
        .time,
    });
  }

  function removeSchedulePost(index: number) {
    if (settings.schedulePosts.length <= 1) return;
    const schedulePosts = settings.schedulePosts.filter((_, itemIndex) => itemIndex !== index);
    setSettings({
      ...settings,
      schedulePosts,
      scheduleTimes: schedulePosts.map(({ time }) => time),
      time: [...schedulePosts].sort((first, second) => first.time.localeCompare(second.time))[0]
        .time,
    });
  }

  async function removeImageUrl(index: number) {
    const imageUrls = imageUrlsText
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean);
    const removedUrl = imageUrls[index];
    const nextUrls = imageUrls.filter((_, itemIndex) => itemIndex !== index);
    if (!removedUrl) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (settings.imageUrls.includes(removedUrl)) {
        const saved = await apiRequest<Settings>('/api/instagram/media', sessionToken, {
          method: 'DELETE',
          body: { mediaUrl: removedUrl },
        });
        setSettings((current) => ({
          ...current,
          imageUrls: saved.imageUrls,
          uploadedMediaCount: saved.uploadedMediaCount,
          generatedImages: saved.generatedImages,
        }));
      }
      setSettings((current) => ({
        ...current,
        schedulePosts: current.schedulePosts.map((post) =>
          post.mediaUrl === removedUrl
            ? { ...post, mediaUrl: '', imageUrl: '', mediaType: 'IMAGE' }
            : post,
        ),
      }));
      setImageUrlsText(nextUrls.join('\n'));
      if (selectedImageUrl === removedUrl) setSelectedImageUrl(nextUrls[0] ?? '');
      setDraft(null);
      setNotice('Image removed from the saved library. It will stay removed after refresh.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to remove the saved image.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function generateDailyImages() {
    if (
      !window.confirm('Generate today’s FLUX.2 Klein 9B images? This uses Cloudflare Workers AI.')
    )
      return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const saved = await apiRequest<Settings>('/api/instagram/generate-images', sessionToken, {
        method: 'POST',
        body: {},
      });
      setSettings(saved);
      setNotice(saved.generationMessage ?? 'Today’s images are ready.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to generate today’s FLUX images.',
      );
      void loadSettings(sessionToken);
    } finally {
      setBusy(false);
    }
  }

  async function generatePreview() {
    if (!selectedImageUrl.trim()) {
      setError('Select media from the library before generating a caption.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    setDraft(null);
    try {
      const result = await apiRequest<{ caption: string }>('/api/instagram/preview', sessionToken, {
        method: 'POST',
        body: { prompt: settings.prompt, imageUrl: selectedImageUrl.trim() },
      });
      setDraft({
        caption: result.caption,
        imageUrl: selectedImageUrl.trim(),
        mediaType: mediaTypeForUrl(selectedImageUrl.trim()),
        altText: '',
      });
      setNotice('Caption preview ready. Nothing has been published.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to generate a caption preview.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function publishNow() {
    if (!draft) return;
    if (
      !window.confirm(
        `Publish this reviewed ${draft.mediaType === 'REELS' ? 'video' : 'image'} and caption to Instagram now?`,
      )
    )
      return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await apiRequest<{ settings: Settings }>(
        '/api/instagram/publish',
        sessionToken,
        {
          method: 'POST',
          body: {
            mediaUrl: draft.imageUrl,
            mediaType: draft.mediaType,
            caption: draft.caption,
            altText: draft.altText,
          },
        },
      );
      setSettings(result.settings);
      setDraft(null);
      setNotice(
        `Your ${draft.mediaType === 'REELS' ? 'Reel' : 'image'} post was published to Instagram.`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to publish to Instagram.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function disconnectInstagram() {
    if (!window.confirm('Disconnect Instagram and stop all scheduled posts?')) return;
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest<Settings>('/api/instagram/disconnect', sessionToken, {
        method: 'POST',
      });
      window.sessionStorage.removeItem(SESSION_STORAGE);
      setSessionToken('');
      setSettings(result);
      setDraft(null);
      setNotice('Instagram disconnected. Scheduled publishing is now off.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to disconnect Instagram.',
      );
    } finally {
      setBusy(false);
    }
  }

  const canManage = Boolean(sessionToken);
  const previewImageHref = draft ? publicImageHref(draft.imageUrl) : null;
  const imageUrlEntries = imageUrlsText
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);
  const scheduleSummary = settings.schedulePosts
    .map(({ date, time }) => `${date ?? 'Daily'} ${formatScheduleTime(time)}`)
    .join(', ');

  return (
    <main id="main" className="page-main instagram-automation-page social-agent-page" tabIndex={-1}>
      <nav className="social-provider-switch" aria-label="Social agents">
        <a className="active" href={`${SITE_BASE_URL}instagram-automation.html`} aria-current="page">
          <Instagram size={16} /> Instagram Agent
        </a>
        <a href={`${SITE_BASE_URL}reddit-automation.html`}>
          <MessageCircle size={16} /> Reddit Agent
        </a>
      </nav>
      <a className="instagram-back-link" href={SITE_BASE_URL}>
        <ArrowLeft size={16} /> Back to ECO
      </a>
      <header className="instagram-hero">
        <div className="instagram-brand-mark">
          <Instagram size={25} />
        </div>
        <span className="eyebrow">ECO · CREATOR STUDIO</span>
        <h1>
          Instagram <span>Agent</span>
        </h1>
        <p>
          Prepare, preview, and schedule original photo and Reel posts from one private workspace.
        </p>
        <div className="instagram-prerequisite">
          <strong>Account requirement</strong>
          <span>
            Meta publishing requires an Instagram Professional account (Business or Creator).
            Personal accounts must be converted first.
          </span>
        </div>
      </header>

      {!API_URL && (
        <section className="instagram-alert" role="alert">
          Set the GitHub Actions variable <code>VITE_INSTAGRAM_WORKER_URL</code> to the deployed
          Instagram Worker URL, then rebuild the Pages site.
        </section>
      )}
      {notice && (
        <p className="instagram-notice" role="status">
          <CheckCircle2 size={17} />
          {notice}
        </p>
      )}
      {error && (
        <p className="instagram-alert" role="alert">
          {error}
        </p>
      )}

      <section className="instagram-overview-grid">
        <article className="instagram-stat-card">
          <span>ACCOUNT</span>
          <strong>{settings.connected ? `@${settings.username}` : 'Not connected'}</strong>
          <small>
            {settings.connected
              ? 'Connected through Instagram OAuth'
              : 'Connect your Professional account to continue'}
          </small>
        </article>
        <article className="instagram-stat-card">
          <span>DAILY PUBLISHING</span>
          <strong>{settings.enabled ? 'Enabled' : 'Paused'}</strong>
          <small>
            {settings.enabled
              ? `${scheduleSummary} · ${settings.timeZone}`
              : 'Preview and publish manually, or enable a schedule'}
          </small>
        </article>
        <article className="instagram-stat-card">
          <span>LAST RESULT</span>
          <strong>{settings.lastStatus.replaceAll('_', ' ')}</strong>
          <small>{settings.lastMessage ?? 'No Instagram posts attempted yet'}</small>
        </article>
      </section>

      <div className="instagram-workspace-grid">
        <section className="instagram-panel">
          <div className="instagram-panel-heading">
            <div className="instagram-heading-icon">
              <Instagram size={18} />
            </div>
            <div>
              <span className="instagram-step-label">STEP 01 · CONNECT</span>
              <h2>Account connection</h2>
              <p>Authorize only the Instagram permissions needed to publish photos and Reels.</p>
            </div>
          </div>
          <p className="instagram-status-line">
            Each Instagram account has its own encrypted token, settings, and management session.
            Your session stays in this browser tab.
          </p>
          <div className="instagram-action-row">
            <button
              className="instagram-primary-button"
              type="button"
              onClick={connectInstagram}
              disabled={!API_URL || busy}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <ExternalLink size={16} />}
              {settings.connected ? 'Reconnect account' : 'Connect Instagram'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => void loadSettings(sessionToken)}
              disabled={!canManage || busy}
            >
              Refresh status
            </button>
            {settings.connected && (
              <button
                className="secondary-button"
                type="button"
                onClick={disconnectInstagram}
                disabled={busy}
              >
                <LogOut size={16} /> Disconnect
              </button>
            )}
          </div>
        </section>

        <section className="instagram-panel instagram-media-panel">
          <div className="instagram-panel-heading">
            <div className="instagram-heading-icon">
              <Image size={18} />
            </div>
            <div>
              <span className="instagram-step-label">STEP 02 · MEDIA</span>
              <h2>Media library</h2>
              <p>Upload up to 10 photos or videos and add up to 30 items to your library.</p>
            </div>
          </div>
          <div className="instagram-action-row instagram-image-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => imageFileInput.current?.click()}
              disabled={
                !canManage ||
                busy ||
                imageUrlEntries.length >= 30 ||
                settings.uploadedMediaCount >= MAX_UPLOADS
              }
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <ImagePlus size={16} />}
              Select photo/video files
            </button>
            <span className="instagram-image-count">
              {imageUrlEntries.length}/30 items · {settings.uploadedMediaCount}/{MAX_UPLOADS}{' '}
              uploads
            </span>
            <input
              ref={imageFileInput}
              className="instagram-file-input"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
              multiple
              onChange={(event) => void uploadMediaFiles(event)}
              disabled={!canManage || busy}
            />
          </div>
          <p className="instagram-media-note">
            {imageUrlEntries.length}/30 library items · {settings.uploadedMediaCount}/{MAX_UPLOADS}{' '}
            uploaded files. PNG/WebP are converted to JPEG. Videos must be MP4/MOV and at most 50
            MB; MP3 audio cannot be published.
          </p>
          <label className="instagram-field">
            <span>Public media URLs · one per line</span>
            <textarea
              rows={5}
              value={imageUrlsText}
              onChange={(event) => {
                setImageUrlsText(event.target.value);
                setDraft(null);
              }}
              placeholder={
                'https://your-site.example/media/post-01.jpg\nhttps://your-site.example/media/reel-01.mp4'
              }
              disabled={!canManage}
            />
            <small>
              Meta must be able to fetch media publicly when publishing. External photo URLs must
              serve JPEG; videos need a public MP4/MOV URL.
            </small>
          </label>
          <p className="instagram-media-note">
            <Upload size={15} /> Uploaded files are hosted at public, unguessable URLs so Meta can
            fetch them. Only upload media you want publicly viewable. JPEG images may be up to 7 MB.
            Removing a saved item deletes it immediately and clears it from any assigned post.
          </p>
          {imageUrlEntries.length > 0 && (
            <ul className="instagram-image-list" aria-label="Media in the library">
              {imageUrlEntries.map((url, index) => (
                <li className="instagram-image-item" key={`${url}-${index}`}>
                  <button
                    className="instagram-image-select"
                    type="button"
                    onClick={() => {
                      setSelectedImageUrl(url);
                      setDraft(null);
                    }}
                    aria-pressed={selectedImageUrl === url}
                  >
                    {mediaTypeForUrl(url) === 'REELS' ? <Video size={15} /> : <Image size={15} />}
                    <span>
                      {mediaTypeForUrl(url) === 'REELS' ? 'Video' : 'Photo'} · {url}
                    </span>
                  </button>
                  <button
                    className="instagram-image-remove"
                    type="button"
                    onClick={() => removeImageUrl(index)}
                    disabled={!canManage || busy}
                    aria-label={`Remove media item ${index + 1}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="instagram-field">
            <span>Preview media</span>
            <select
              value={selectedImageUrl}
              onChange={(event) => {
                setSelectedImageUrl(event.target.value);
                setDraft(null);
              }}
              disabled={!canManage || !imageUrlEntries.length}
            >
              {!imageUrlEntries.length && <option value="">Add media first</option>}
              {imageUrlEntries.map((url, index) => (
                <option key={url} value={url}>
                  {mediaTypeForUrl(url) === 'REELS' ? 'Video' : 'Photo'} {index + 1} · {url}
                </option>
              ))}
            </select>
          </label>
          <p className="instagram-media-note">
            Unsaved URL edits are saved with studio settings. Use the trash button to permanently
            remove a saved URL now.
          </p>
        </section>
      </div>

      <section className="instagram-panel instagram-schedule-panel">
        <div className="instagram-panel-heading">
          <div className="instagram-heading-icon">
            <Sparkles size={18} />
          </div>
          <div>
            <span className="instagram-step-label">STEP 03 · SCHEDULE</span>
            <h2>Post schedule &amp; generation</h2>
            <p>
              Give each post its own photo or video, details, caption, and time. Automatic
              publishing stays off until enabled.
            </p>
          </div>
        </div>
        <form className="instagram-settings-form" onSubmit={saveSettings}>
          <label className="instagram-field">
            <span>Agent instructions</span>
            <textarea
              rows={3}
              value={settings.prompt}
              onChange={(event) => setSettings({ ...settings, prompt: event.target.value })}
              maxLength={3000}
              disabled={!canManage}
            />
            <small>
              The caption model cannot inspect private image data; describe the style or topic you
              want.
            </small>
          </label>
          <label className="instagram-toggle instagram-auto-toggle">
            <input
              type="checkbox"
              checked={settings.dailyImageGeneration}
              onChange={(event) =>
                setSettings({ ...settings, dailyImageGeneration: event.target.checked })
              }
              disabled={!canManage}
            />
            <span>
              <strong>Generate fresh daily images with FLUX.2 Klein 9B</strong>
              <small>
                Uses the Cloudflare account’s shared free AI quota (10,000 neurons per day). Quota
                exhaustion pauses image and caption generation until reset; this dashboard will not
                enable paid usage. After upgrading, image pricing is about $0.015 each.
              </small>
            </span>
          </label>
          <div className="instagram-action-row instagram-generation-row">
            <button
              className="secondary-button"
              type="button"
              onClick={() => void generateDailyImages()}
              disabled={!canManage || busy || !settings.connected || !settings.dailyImageGeneration}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />}
              Generate due post images now
            </button>
            <span className="instagram-image-count">
              {settings.generationStatus.replaceAll('_', ' ')}
              {settings.lastGenerationDate ? ` · ${settings.lastGenerationDate}` : ''}
            </span>
          </div>
          {settings.generationMessage && (
            <p className="instagram-media-note">{settings.generationMessage}</p>
          )}
          <div className="instagram-schedule-row">
            <label className="instagram-field">
              <span>Time zone</span>
              <input
                value={settings.timeZone}
                onChange={(event) => setSettings({ ...settings, timeZone: event.target.value })}
                placeholder="Africa/Casablanca"
                disabled={!canManage}
              />
              <small>Use an IANA zone, for example Africa/Casablanca.</small>
            </label>
            <label className="instagram-field">
              <span>Post slots · {settings.schedulePosts.length}/10</span>
              <small>
                Every post has its own date, time, media, publishing details, caption, and optional
                boost reminder.
              </small>
            </label>
          </div>
          <div className="instagram-post-list">
            {settings.schedulePosts.map((post, index) => {
              const generated = settings.generatedImages.find((image) => image.postId === post.id);
              const selectedMedia = post.mediaUrl || post.imageUrl || generated?.url || '';
              return (
                <article className="instagram-post-card" key={post.id}>
                  <div className="instagram-post-heading">
                    <strong>Post {index + 1}</strong>
                    <button
                      className="instagram-image-remove"
                      type="button"
                      onClick={() => removeSchedulePost(index)}
                      disabled={!canManage || settings.schedulePosts.length <= 1}
                      aria-label={`Remove post ${index + 1}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="instagram-field">
                    <span>Publish time</span>
                    <ScheduleTimePicker
                      value={post.time}
                      postNumber={index + 1}
                      disabled={!canManage}
                      onChange={(time) => updateScheduledPost(index, { time })}
                    />
                  </div>
                  <label className="instagram-field">
                    <span>Publish date</span>
                    <input
                      type="date"
                      value={post.date ?? ''}
                      onChange={(event) =>
                        updateScheduledPost(index, { date: event.target.value || null })
                      }
                      disabled={!canManage}
                    />
                    <small>
                      Choose a future date to publish once in the selected time zone; leave it blank
                      to repeat daily.
                    </small>
                  </label>
                  <label className="instagram-field">
                    <span>Photo or video for this post</span>
                    <select
                      value={selectedMedia}
                      onChange={(event) => {
                        const mediaUrl = event.target.value;
                        updateScheduledPost(index, {
                          mediaUrl,
                          imageUrl: mediaUrl,
                          mediaType: mediaUrl ? mediaTypeForUrl(mediaUrl) : 'IMAGE',
                        });
                      }}
                      disabled={!canManage}
                    >
                      <option value="">
                        {settings.dailyImageGeneration && post.mediaType === 'IMAGE'
                          ? generated
                            ? 'Today’s FLUX photo'
                            : 'Generate a daily photo with FLUX'
                          : 'Choose photo or video'}
                      </option>
                      {imageUrlEntries.map((url, imageIndex) => (
                        <option key={url} value={url}>
                          {mediaTypeForUrl(url) === 'REELS' ? 'Library video' : 'Library photo'}{' '}
                          {imageIndex + 1} · {url}
                        </option>
                      ))}
                      {generated && (
                        <option value={generated.url}>Today’s generated FLUX photo</option>
                      )}
                    </select>
                    {selectedMedia && mediaTypeForUrl(selectedMedia) === 'REELS' && (
                      <video
                        className="instagram-generated-preview"
                        src={selectedMedia}
                        controls
                        preload="metadata"
                        aria-label={`Video preview for post ${index + 1}`}
                      />
                    )}
                    {generated && post.mediaType === 'IMAGE' && (
                      <a
                        className="instagram-generated-preview"
                        href={generated.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img src={generated.url} alt={`Generated image for post ${index + 1}`} />
                        <span>Open generated image</span>
                      </a>
                    )}
                  </label>
                  {post.mediaType === 'IMAGE' && (
                    <label className="instagram-field">
                      <span>FLUX photo instructions</span>
                      <textarea
                        rows={2}
                        maxLength={2048}
                        value={post.imagePrompt}
                        onChange={(event) =>
                          updateScheduledPost(index, { imagePrompt: event.target.value })
                        }
                        disabled={!canManage}
                      />
                    </label>
                  )}
                  <label className="instagram-field">
                    <span>Post title · optional</span>
                    <input
                      value={post.title}
                      maxLength={150}
                      onChange={(event) =>
                        updateScheduledPost(index, { title: event.target.value })
                      }
                      disabled={!canManage}
                    />
                  </label>
                  <label className="instagram-field">
                    <span>Description · optional</span>
                    <textarea
                      rows={3}
                      maxLength={1600}
                      value={post.description}
                      onChange={(event) =>
                        updateScheduledPost(index, { description: event.target.value })
                      }
                      disabled={!canManage}
                    />
                  </label>
                  <label className="instagram-field">
                    <span>Hashtags · optional</span>
                    <textarea
                      rows={2}
                      maxLength={600}
                      value={post.hashtags}
                      onChange={(event) =>
                        updateScheduledPost(index, { hashtags: event.target.value })
                      }
                      placeholder="#technology #ecosystem"
                      disabled={!canManage}
                    />
                  </label>
                  <label className="instagram-field">
                    <span>Alternative text · optional</span>
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={post.altText}
                      onChange={(event) =>
                        updateScheduledPost(index, { altText: event.target.value })
                      }
                      disabled={!canManage}
                    />
                    <small>
                      Instagram applies this to photo posts; the API does not attach alt text to
                      Reels.
                    </small>
                  </label>
                  <label className="instagram-field">
                    <span>Caption for this post · optional</span>
                    <textarea
                      rows={2}
                      maxLength={2200}
                      value={post.caption}
                      onChange={(event) =>
                        updateScheduledPost(index, { caption: event.target.value })
                      }
                      placeholder="Leave blank to compose from title, description, and hashtags."
                      disabled={!canManage}
                    />
                    <small>
                      If all these fields are blank, the Worker may try an AI caption; use the
                      preview button to review AI text first.
                    </small>
                  </label>
                  <label className="instagram-toggle">
                    <input
                      type="checkbox"
                      checked={post.boostAfterPublish}
                      onChange={(event) =>
                        updateScheduledPost(index, { boostAfterPublish: event.target.checked })
                      }
                      disabled={!canManage}
                    />
                    <span>
                      <strong>Remind me to review boosting after publish</strong>
                      <small>
                        Opens Meta Business Suite after the post succeeds. No ad is created and no
                        budget is spent.
                      </small>
                    </span>
                  </label>
                </article>
              );
            })}
          </div>
          <button
            className="secondary-button instagram-add-time"
            type="button"
            onClick={addSchedulePost}
            disabled={!canManage || settings.schedulePosts.length >= 10}
          >
            <Plus size={15} /> Add post slot
          </button>
          <small className="instagram-schedule-help">
            Choose any minute from 00 to 59. A selected date publishes once; a blank date repeats
            daily. The Worker checks every minute.
          </small>
          <label className="instagram-toggle instagram-auto-toggle">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(event) => setSettings({ ...settings, enabled: event.target.checked })}
              disabled={!canManage}
            />
            <span>
              <strong>Automatically publish at the scheduled times</strong>
              <small>
                Requires a connected Business/Creator account. A selected date publishes once;
                leaving the date blank repeats that post daily.
              </small>
            </span>
          </label>
          <div className="instagram-action-row">
            <button
              className="instagram-primary-button"
              type="submit"
              disabled={!canManage || busy}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />} Save studio
              settings
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={generatePreview}
              disabled={!canManage || busy || !imageUrlEntries.length}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />} Generate
              caption preview
            </button>
          </div>
        </form>
      </section>

      {draft && (
        <section className="instagram-panel instagram-preview" aria-live="polite">
          <div className="instagram-panel-heading">
            <div className="instagram-heading-icon">
              <Image size={18} />
            </div>
            <div>
              <h2>Review before publishing</h2>
              <p>This is only a preview. Nothing has been posted yet.</p>
            </div>
          </div>
          <div className="instagram-preview-grid">
            <div className="instagram-image-preview">
              {previewImageHref && draft.mediaType === 'REELS' ? (
                <video
                  src={previewImageHref}
                  controls
                  preload="metadata"
                  aria-label="Selected Reel video preview"
                />
              ) : previewImageHref ? (
                <a href={previewImageHref} target="_blank" rel="noreferrer">
                  <Image size={20} />
                  <span>Open the selected media</span>
                  <ExternalLink size={16} />
                </a>
              ) : (
                <p>The selected media URL is not a valid public HTTPS address.</p>
              )}
            </div>
            <label className="instagram-field">
              <span>Caption · edit before publishing</span>
              <textarea
                rows={8}
                maxLength={2200}
                value={draft.caption}
                onChange={(event) => setDraft({ ...draft, caption: event.target.value })}
              />
              <small>
                {draft.caption.length}/2200 characters. Publishing requires your confirmation.
              </small>
            </label>
            {draft.mediaType === 'IMAGE' && (
              <label className="instagram-field">
                <span>Alternative text · optional</span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={draft.altText}
                  onChange={(event) => setDraft({ ...draft, altText: event.target.value })}
                />
                <small>
                  Instagram supports alt text for image posts; it is not applied to Reels.
                </small>
              </label>
            )}
          </div>
          <div className="instagram-action-row">
            <button
              className="instagram-primary-button"
              type="button"
              onClick={publishNow}
              disabled={busy || !canManage}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Instagram size={16} />} Publish
              reviewed post now
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => setDraft(null)}
              disabled={busy}
            >
              Discard preview
            </button>
          </div>
        </section>
      )}

      <section className="instagram-panel instagram-status-panel">
        <div className="instagram-panel-heading">
          <div className="instagram-heading-icon">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <span className="instagram-step-label">STEP 04 · REVIEW</span>
            <h2>Automation status</h2>
            <p>Scheduled publishing supports up to 10 posts, with a date and time for each.</p>
          </div>
        </div>
        {!canManage && <p>Connect an Instagram account to load its automation status.</p>}
        {canManage && !loaded && (
          <p>{busy ? 'Loading status…' : 'Refresh status to check the latest Worker state.'}</p>
        )}
        {loaded && (
          <div className="instagram-status-details">
            <p>
              <strong>Account:</strong>{' '}
              {settings.connected ? `@${settings.username}` : 'Not connected'}
            </p>
            <p>
              <strong>Schedule:</strong>{' '}
              {settings.enabled
                ? `On · ${settings.scheduleTimes.join(', ')} ${settings.timeZone}`
                : 'Off'}
            </p>
            <p>
              <strong>Last result:</strong> {settings.lastMessage ?? settings.lastStatus}
            </p>
            {settings.lastMediaId && (
              <a
                href={`https://www.instagram.com/${settings.username}/`}
                target="_blank"
                rel="noreferrer"
              >
                Open Instagram profile <ExternalLink size={14} />
              </a>
            )}
            {settings.boostReminders.length > 0 && (
              <div className="instagram-boost-reminder">
                <strong>Boost reminders</strong>
                <p>
                  Review each published post in Meta Business Suite if you choose. No ad or spend
                  was created.
                </p>
                <ul>
                  {settings.boostReminders.map((reminder) => (
                    <li key={reminder.mediaId}>
                      Post {reminder.postId} · {reminder.mediaType === 'REELS' ? 'Reel' : 'Photo'} ·{' '}
                      {new Date(reminder.publishedAt).toLocaleString()}{' '}
                      <a href={reminder.url} target="_blank" rel="noreferrer">
                        Review post and boost options <ExternalLink size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      <p className="instagram-legal-note">
        Uses Meta’s official Instagram publishing API. A Professional account, Meta app credentials,
        required permissions, public JPEG images, and MP4/MOV videos are required. PNG and WebP
        uploads are converted to JPEG. Review Meta’s platform terms and Instagram’s content policies
        before enabling automatic publishing.
      </p>
    </main>
  );
}
