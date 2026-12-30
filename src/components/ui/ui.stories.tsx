import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { today } from '@/utils/dates';
import { Button, Card, CheckRow, ChipGroup, DayPicker, MediaRow, Message, Section, Segmented, Stepper, Tag, TextField } from '.';

/** The pieces every screen is built from. */
const meta: Meta = { title: 'Pieces' };
export default meta;

export const Buttons: StoryObj = {
  render: () => (
    <div className="stack">
      <Button>Primary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="accent">Accent</Button>
      <Button variant="plain">Plain</Button>
      <Button busy>Busy</Button>
      <div className="row"><Button size="sm" variant="soft">Small</Button></div>
    </div>
  ),
};

export const Rows: StoryObj = {
  render: () => (
    <Section title="Thursday 7">
      <MediaRow title="Carrot soup" overline="Lunch for 2" action={<Button size="sm" variant="soft">Change</Button>}><Tag>In season</Tag></MediaRow>
      <MediaRow title="Nothing planned yet" overline="Dinner for 4" isEmpty />
      <CheckRow label="Leeks" detail="1 kg" checked onChange={() => {}} strikes />
      <Message tone="error">Something went wrong.</Message>
    </Section>
  ),
};

function Inputs() {
  const [count, setCount] = useState(4);
  const [shelf, setShelf] = useState('a');
  const [chips, setChips] = useState(['quick']);
  const [days, setDays] = useState([today()]);
  return (
    <div className="stack-lg">
      <Card>
        <Segmented label="Shelf" value={shelf} onChange={setShelf} options={[{ value: 'a', label: 'To buy' }, { value: 'b', label: 'At home' }]} />
        <TextField label="Name" placeholder="On a colour" />
      </Card>
      <TextField label="Name" hint="On white" />
      <Stepper label="People" value={count} onChange={setCount} />
      <ChipGroup label="Wishes" selected={chips} onChange={setChips} options={[{ value: 'quick', label: 'Under 30 min' }, { value: 'cheap', label: 'Low budget' }]} />
      <DayPicker title="Which days?" selected={days} onChange={setDays} />
    </div>
  );
}
export const Fields: StoryObj = { render: () => <Inputs /> };
