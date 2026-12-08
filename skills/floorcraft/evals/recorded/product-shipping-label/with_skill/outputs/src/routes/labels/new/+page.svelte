<script>
  let state = "idle";
  const print = async () => {
    state = "pending";
    state = "done";
  };
</script>

<h1>New label</h1>
<label for="weight">Weight in ounces</label>
<input id="weight" type="number" />
<button on:click={print} type="button">{state === "pending" ? "Printing label" : "Print label"}</button>
{#if state === "done"}<p role="status">Label printed.</p>{/if}
