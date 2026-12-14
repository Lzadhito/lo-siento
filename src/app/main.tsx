import { render } from "@solidjs/web";
import "./styles.css";
import { Hello } from "./Hello";

render(() => <Hello />, document.getElementById("root")!);
