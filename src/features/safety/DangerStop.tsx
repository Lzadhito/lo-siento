import { dangerStop, notMedicalAdvice } from "./copy";

export function DangerStop() {
  return (
    <div class="flex flex-col gap-4">
      <h1 class="text-2xl font-bold">{dangerStop.title}</h1>
      <div role="alert" class="alert alert-warning alert-soft text-base-content">
        <span>{dangerStop.body}</span>
      </div>
      <p class="text-sm opacity-70">{notMedicalAdvice}</p>
      <a href="/" class="btn btn-primary btn-lg w-full">
        Back home
      </a>
    </div>
  );
}
