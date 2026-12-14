import { Page, Navbar, Block, BlockTitle, Button } from 'framework7-react';

export function Home() {
  return (
    <Page>
      <Navbar title="Lo Siento" />
      <BlockTitle>Today</BlockTitle>
      <Block>
        <p>Your pocket coach for the gym.</p>
        <Button large fill>Start session</Button>
      </Block>
    </Page>
  );
}
