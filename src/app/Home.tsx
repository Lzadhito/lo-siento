import { Page, Navbar, Block, BlockTitle, Button, List, ListItem } from 'framework7-react';
import { exerciseById, sessionA } from '../content';

export function Home() {
  return (
    <Page>
      <Navbar title="Lo Siento" />
      <BlockTitle>Today</BlockTitle>
      <Block>
        <Button large fill>Start session</Button>
      </Block>
      <BlockTitle>Session A</BlockTitle>
      <List strong inset dividers>
        {sessionA.slots.map((slot) => {
          const e = exerciseById[slot.recommended];
          return <ListItem key={slot.recommended} title={e.name} footer={e.why} />;
        })}
      </List>
    </Page>
  );
}
