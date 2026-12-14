import { App as F7App, View } from 'framework7-react';
import { Home } from './Home';
import { UpdatePrompt } from './UpdatePrompt';

const routes = [{ path: '/', component: Home }];

export function App() {
  return (
    <F7App name="Lo Siento" theme="ios" routes={routes}>
      <View main url="/" />
      <UpdatePrompt />
    </F7App>
  );
}
