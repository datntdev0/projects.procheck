import { type Meta, type StoryObj } from '@storybook/angular-vite';

import { AssistantDemoComponent } from './assistant-demo.component';
import {
  CODEX_APPROVAL,
  HEALTH_CHECK,
  INTERRUPT,
  PERMISSION,
  QUESTION,
  STREAMING,
  TOOL_ACTIVITY,
} from './assistant-scenarios';

const meta: Meta<AssistantDemoComponent> = {
  title: 'FEATURES/Assistant',
  component: AssistantDemoComponent,
  args: { animate: true, interruptAfterMs: null },
  argTypes: {
    scenario: { control: false },
    animate: { control: 'boolean', description: 'Stream text and tool calls with delays; off renders each step at once.' },
    interruptAfterMs: { control: 'number', description: 'Press Stop automatically after this many milliseconds.' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'The Assistant panel with the agent running in host mode (one long-lived CLI session per chat). ' +
          'Every story is interactive: answer the permission and question cards, press Stop to interrupt, then send another message. ' +
          'Use the replay button in the panel header to start over.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AssistantDemoComponent>;

export const Walkthrough: Story = {
  args: { scenario: HEALTH_CHECK },
  parameters: { docs: { description: { story: 'Full turn: streamed text, tool calls, a question, an edit allowed by project policy, then a command that waits for your approval.' } } },
};

export const Streaming: Story = {
  args: { scenario: STREAMING },
  parameters: { docs: { description: { story: 'Text arrives as deltas with a caret, in a general chat without tools.' } } },
};

export const ToolActivity: Story = {
  args: { scenario: TOOL_ACTIVITY },
  parameters: { docs: { description: { story: 'Each tool call is a row with its target; expand it to see the output.' } } },
};

export const PermissionRequest: Story = {
  args: { scenario: PERMISSION },
  parameters: { docs: { description: { story: 'The agent waits, with no time limit, until you allow once, allow for the chat, or deny.' } } },
};

export const Question: Story = {
  args: { scenario: QUESTION },
  parameters: { docs: { description: { story: 'AskUserQuestion arrives as a form: pick an option and the agent continues with your answer.' } } },
};

export const Interrupt: Story = {
  args: { scenario: INTERRUPT, interruptAfterMs: 4000 },
  parameters: { docs: { description: { story: 'Stop interrupts the turn but keeps the session: the next message is answered without restarting the CLI.' } } },
};

export const CodexApproval: Story = {
  args: { scenario: CODEX_APPROVAL },
  parameters: { docs: { description: { story: 'The same card for Codex: command approvals from app-server.' } } },
};
