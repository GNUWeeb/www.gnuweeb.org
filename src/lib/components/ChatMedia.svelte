<script lang="ts">
  import { fileURL, isTgs, type Media } from "#lib/chat.ts";
  import AnimatedSticker from "./AnimatedSticker.svelte";

  export let media: Media;
  export let type: string;

  $: url = fileURL(media.url);
  $: thumb = fileURL(media.thumb);
  $: sticker = type === "sticker";
  $: label = media.name || media.emoji || type.replaceAll("_", " ");
  $: loop = sticker || media.render === "animation";
</script>

{#if url && isTgs(media)}
  {#key url}
    <AnimatedSticker {url} data={media.stickerData} {label} />
  {/key}
{:else if url && (media.render === "video" || media.render === "animation" || media.format === "webm")}
  <video
    src={url}
    poster={thumb}
    aria-label={label}
    playsinline
    preload="none"
    controls={!loop}
    muted={loop}
    autoplay={loop}
    {loop}
    width={media.w}
    height={media.h}
    class="rounded-md max-h-60 {sticker ? 'w-32' : 'w-full'} {type === 'video_note'
      ? 'rounded-full'
      : ''}"
  >
    <a href={url}>{label}</a>
  </video>
{:else if url && (media.render === "audio" || type === "voice" || type === "audio")}
  <audio src={url} aria-label={label} controls preload="none" class="max-w-full"></audio>
{:else if url && media.render === "image" && type !== "document"}
  <a href={url} target="_blank" rel="noreferrer">
    <img
      src={url}
      alt={label}
      loading="lazy"
      width={media.w}
      height={media.h}
      class="rounded-md object-contain max-h-60 {sticker ? 'w-32' : 'w-full'}"
    />
  </a>
{:else}
  {#if thumb}
    <img src={thumb} alt="" loading="lazy" class="rounded-md max-h-32" />
  {/if}
  {#if url}
    <a href={url} target="_blank" rel="noreferrer" class="block text-sky-400 hover:underline">
      {label}{media.size ? ` (${Math.ceil(media.size / 1024)} KB)` : ""}
    </a>
  {:else}
    <span class="italic">{label} unavailable</span>
  {/if}
{/if}
