import { dangerStop, notMedicalAdvice } from "./copy";

/** Takes the workout's place on the Today page while a danger sign is picked. */
export function DangerStop() {
  return (
    <section class="card bg-base-200 flex flex-col gap-4 p-4">
      <h2 class="text-xl font-bold">{dangerStop.title}</h2>
      <div role="alert" class="alert alert-warning alert-soft text-base-content">
        <span>{dangerStop.body}</span>
      </div>
      <p class="text-sm opacity-70">{notMedicalAdvice}</p>
      <a href="/" class="btn btn-primary btn-lg w-full">
        Back home
      </a>
    </section>
  );
}
