import React from 'react';
import { StyleSheet, View } from 'react-native';
import Video from 'react-native-video';

// ── Clouds video source ────────────────────────────────────────────────
// Bundled looping clip (src/assets/clouds.mp4). Swap the file to change it,
// or replace this with `{ uri: 'https://…/clouds.mp4' }` to stream instead.
const SOURCE = require('../assets/wallpaper.mp4');
// ───────────────────────────────────────────────────────────────────────

type Props = {
  /** Top color of the active weather gradient, used to tint the clouds. */
  tint?: string;
  /** Pause playback (e.g. while a modal is open) to save battery. */
  paused?: boolean;
};

/**
 * A single full-screen looping clouds video, sitting above the weather
 * gradient. The gradient's color washes over it via the `tint` overlay so
 * the clouds still read as "sunny", "stormy", etc. Renders nothing until a
 * video SOURCE is set, so the app looks unchanged until you add the clip.
 */
export default function CloudsBackground({ tint, paused = false }: Props) {
  if (!SOURCE) {
    return null;
  }
  return (
    <View style={styles.fill} pointerEvents="none">
      <Video
        source={SOURCE}
        style={StyleSheet.absoluteFill}
        resizeMode="cover" // fill the whole screen, cropping overflow
        repeat // seamless loop
        muted // never play audio
        paused={paused}
        disableFocus
        playInBackground={false}
        ignoreSilentSwitch="obey"
      />
      {tint ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: 0 }]} />
      ) : null}
      {/* Slight dark scrim keeps task text readable over the video. */}
      <View style={[StyleSheet.absoluteFill, styles.scrim]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  scrim: {
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
});
