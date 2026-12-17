<script lang="ts">
  import { onMount } from "svelte";
  import type { AnimationItem } from "lottie-web";

  export let url: string;
  export let data: string | undefined;
  export let label: string;

  let container: HTMLDivElement;
  let ready = false;

  onMount(() => {
    const controller = new AbortController();
    let animation: AnimationItem | undefined;

    async function load() {
      const response = await fetch(data ? "data:application/octet-stream;base64," + data : url, {
        signal: controller.signal
      });
      if (!response.ok) return;
      const bytes = new Uint8Array(await response.arrayBuffer());
      const blob = new Blob([bytes]);
      const stream =
        bytes[0] === 31 && bytes[1] === 139
          ? blob.stream().pipeThrough(new DecompressionStream("gzip"))
          : blob.stream();
      const animationData = await new Response(stream).json();
      const { default: lottie } = await import("lottie-web/build/player/lottie_light");
      if (controller.signal.aborted) return;
      animation = lottie.loadAnimation({
        container,
        animationData,
        renderer: "svg",
        loop: true,
        autoplay: !matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      ready = true;
    }

    load().catch(() => {
      ready = false;
    });
    return () => {
      controller.abort();
      animation?.destroy();
    };
  });
</script>

<div class="relative w-32 max-w-full aspect-square" role="img" aria-label={label}>
  <div bind:this={container} class="w-full h-full"></div>
  {#if !ready}
    <span class="absolute inset-0 grid place-items-center text-2xl">{label}</span>
  {/if}
</div>
