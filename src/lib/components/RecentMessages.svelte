<script lang="ts">
  import { onMount, tick } from "svelte";
  import { getRecentMessages, fileURL, serviceText, type Message } from "#lib/chat.ts";
  import { CHAT_URL } from "#lib/constants.ts";
  import { dateFormat, getFixedRandomColor } from "#lib";
  import ChatMedia from "./ChatMedia.svelte";

  export let data: Message[] | null;
  export let innerWidth: number;

  let chatRootEl: HTMLDivElement;
  let messages = data ?? [];
  let failed = data === null;

  function gotoReply(id: number, event: MouseEvent) {
    const target = document.getElementById(`message-${id}`);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: innerWidth >= 1280 ? "smooth" : "instant",
      block: "nearest"
    });
    target.animate([{ backgroundColor: "#404040" }, { backgroundColor: "transparent" }], {
      duration: 2000
    });
  }

  onMount(() => {
    chatRootEl.scrollTop = chatRootEl.scrollHeight;
    let active = true;
    async function refresh() {
      if (document.hidden) return;
      const latest = await getRecentMessages();
      if (!active) return;
      failed = latest === null;
      if (!latest) return;
      const { scrollHeight, scrollTop, clientHeight } = chatRootEl;
      messages = latest;
      await tick();
      if (active && scrollHeight - scrollTop - clientHeight < 24) {
        chatRootEl.scrollTop = chatRootEl.scrollHeight;
      }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  });
</script>

<div
  class="border border-neutral-800 rounded-xl overflow-hidden
            w-full md:max-w-lg lg:max-w-3xl xl:w-[20rem]"
>
  <div class="px-5 py-2 border-b border-neutral-800 text-center">
    <h1 class="text-lg font-bold">Recent Group Messages</h1>
    <a
      href={CHAT_URL}
      target="_blank"
      rel="noreferrer"
      class="text-xs text-sky-400 hover:underline"
    >
      {failed && messages.length ? "Showing saved messages - " : ""}Open live chat
    </a>
  </div>

  <div bind:this={chatRootEl} class="px-3 py-2 space-y-1 text-sm max-h-[500px] overflow-y-auto">
    {#each messages as msg (msg.message_id)}
      {@const name = msg.sender?.name || msg.sender_chat?.title || ""}
      {@const photo = fileURL(msg.sender?.photo ?? msg.sender_chat?.photo)}
      {@const reply = msg.reply_to}
      {@const preview = msg.link_preview}
      <div id="message-{msg.message_id}" class="[overflow-wrap:anywhere] rounded-lg">
        {#if msg.service || msg.content_type === "service"}
          <div class="text-center text-xs text-neutral-400 py-2">
            <a href="https://t.me/gnuweeb/{msg.message_id}" target="_blank" rel="noreferrer">
              {name}
              {serviceText(msg)}
            </a>
            {#if msg.media}
              <div class="w-24 mx-auto mt-1"><ChatMedia media={msg.media} type="photo" /></div>
            {/if}
          </div>
        {:else}
          <div class="chat chat-start w-full">
            <div class="chat-image avatar">
              <div class="w-10 rounded-full bg-neutral-800 text-center leading-10">
                {#if photo}
                  <img src={photo} alt="" loading="lazy" width="40" height="40" />
                {:else}
                  {Array.from(name)[0] || "?"}
                {/if}
              </div>
            </div>

            <div class="chat-bubble space-y-1 text-neutral-300">
              <div class="chat-header font-semibold truncate {getFixedRandomColor(name)[0]}">
                {name || "Unknown sender"}
              </div>
              {#if msg.forward}
                <div class="text-xs text-neutral-400">Forwarded from {msg.forward}</div>
              {/if}
              {#if reply}
                <a
                  href="https://t.me/gnuweeb/{reply.message_id}"
                  target="_blank"
                  rel="noreferrer"
                  on:click={(event) => gotoReply(reply.message_id, event)}
                  class="block border-l-2 border-sky-400 pl-2 hover:bg-neutral-800"
                >
                  <span class="block truncate text-sky-400">{reply.sender_name || "Reply"}</span>
                  <span class="block truncate">
                    {reply.deleted ? "Deleted message" : reply.snippet || "View message"}
                  </span>
                </a>
              {/if}
              {#if msg.media}
                <ChatMedia media={msg.media} type={msg.content_type} />
              {/if}
              {#each msg.album ?? [] as media (media)}
                <ChatMedia {media} type={msg.content_type} />
              {/each}
              {#if msg.text}
                <div class="whitespace-pre-wrap line-clamp-5">{msg.text}</div>
              {:else if !msg.media && !preview}
                <div class="italic">{msg.content_type.replaceAll("_", " ")}</div>
              {/if}
              {#if preview && /^https?:\/\//i.test(preview.url)}
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noreferrer"
                  class="block bg-neutral-800 border-l-2 border-sky-500 rounded p-2 text-xs hover:bg-neutral-700"
                >
                  {#if fileURL(preview.media?.thumb)}
                    <img
                      src={fileURL(preview.media?.thumb)}
                      loading="lazy"
                      alt=""
                      class="rounded mb-1 max-h-32"
                    />
                  {/if}
                  {#if preview.site}<span class="text-sky-400">{preview.site}</span>{/if}
                  <strong class="line-clamp-2">{preview.title || preview.url}</strong>
                  {#if preview.desc}<span class="line-clamp-3">{preview.desc}</span>{/if}
                </a>
              {/if}
              {#each msg.reactions ?? [] as reaction (reaction)}
                <span class="inline-block px-2 bg-neutral-800 rounded-full text-xs">
                  {reaction.emoji}
                  {reaction.count}
                </span>
              {/each}
              <div class="flex flex-wrap justify-between gap-2 pt-1 text-xs">
                <a
                  href="https://t.me/gnuweeb/{msg.message_id}"
                  target="_blank"
                  rel="noreferrer"
                  class="text-sky-400 font-semibold"
                >
                  Read more
                </a>
                <time datetime={msg.date} class="text-neutral-400">
                  {msg.edited_at ? "edited " : ""}{dateFormat(msg.date)}
                </time>
              </div>
            </div>
          </div>
        {/if}
      </div>
    {:else}
      <div class="italic text-center p-3">
        {failed ? "Unable to load messages." : "No recent messages."}
      </div>
    {/each}
  </div>

  <a href="https://t.me/gnuweeb" draggable="false" target="_blank">
    <div
      class="p-3 border-t border-neutral-800 hover:bg-neutral-800
            flex justify-center items-center w-full"
    >
      <span class="select-none font-semibold text-sky-500 mr-1">Join</span>
      <svg
        class="w-3 h-3 text-neutral-500"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
      >
        <path
          d="M 40.960938 4.9804688 A 2.0002 2.0002 0 0 0 40.740234 5 L 28 5 A 2.0002 2.0002 0 1 0 28 9 L 36.171875 9 L 22.585938 22.585938 A 2.0002 2.0002 0 1 0 25.414062 25.414062 L 39 11.828125 L 39 20 A 2.0002 2.0002 0 1 0 43 20 L 43 7.2460938 A 2.0002 2.0002 0 0 0 40.960938 4.9804688 z M 12.5 8 C 8.3826878 8 5 11.382688 5 15.5 L 5 35.5 C 5 39.617312 8.3826878 43 12.5 43 L 32.5 43 C 36.617312 43 40 39.617312 40 35.5 L 40 26 A 2.0002 2.0002 0 1 0 36 26 L 36 35.5 C 36 37.446688 34.446688 39 32.5 39 L 12.5 39 C 10.553312 39 9 37.446688 9 35.5 L 9 15.5 C 9 13.553312 10.553312 12 12.5 12 L 22 12 A 2.0002 2.0002 0 1 0 22 8 L 12.5 8 z"
        ></path>
      </svg>
    </div>
  </a>
</div>

<style lang="postcss">
  .chat {
    @apply grid gap-x-3 py-1;
  }

  .chat-start {
    @apply place-items-start grid-cols-[auto,minmax(0,1fr)];
  }

  .chat-image {
    @apply row-span-2 self-end;
  }

  .chat-start .chat-image {
    @apply col-start-1;
  }

  .chat-start .chat-header {
    @apply col-start-2;
  }

  .chat-bubble {
    @apply relative block w-fit px-4 py-2 max-w-[90%] rounded-2xl
    min-h-[2.75rem] min-w-[2.75rem] bg-neutral-900;
  }

  .chat-bubble::before {
    @apply absolute bottom-0 h-3 w-3 bg-inherit content-[""];
    mask-size: contain;
    -webkit-mask-size: contain;
    mask-repeat: no-repeat;
    -webkit-mask-repeat: no-repeat;
    mask-position: center;
    -webkit-mask-position: center;
  }

  .chat-start .chat-bubble {
    @apply col-start-2 rounded-bl-none;
  }

  .chat-start .chat-bubble::before {
    @apply content-[""] -left-3;
    mask-image: url("data:image/svg+xml,%3csvg width='3' height='3' xmlns='http://www.w3.org/2000/svg'%3e%3cpath fill='black' d='m 0 3 L 3 3 L 3 0 C 3 1 1 3 0 3'/%3e%3c/svg%3e");
    -webkit-mask-image: url("data:image/svg+xml,%3csvg width='3' height='3' xmlns='http://www.w3.org/2000/svg'%3e%3cpath fill='black' d='m 0 3 L 3 3 L 3 0 C 3 1 1 3 0 3'/%3e%3c/svg%3e");
  }

  .avatar {
    @apply relative inline-flex;
  }

  .avatar > div {
    @apply block aspect-square overflow-hidden;
  }
</style>
