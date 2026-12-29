import { SettingsCard, SettingsRow } from "@getpaseo/plugin/client/ui";
import { Component, type ReactNode } from "react";
import { RefinedScreen } from "./RefinedScreen";
import { SaverSection } from "./SaverSection";

/** Keeps a section that crashes from taking the other one with it. */
class Fence extends Component<{ children: ReactNode }, { error: string }> {
  state = { error: "" };
  static getDerivedStateFromError(error: unknown) {
    return { error: String(error) };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <SettingsCard>
        <SettingsRow label={this.state.error} />
      </SettingsCard>
    );
  }
}

export function SettingsPage() {
  return (
    <>
      <Fence>
        <RefinedScreen />
      </Fence>
      <Fence>
        <SaverSection />
      </Fence>
    </>
  );
}
