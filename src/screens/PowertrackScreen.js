import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import Svg, { Polygon, Line } from 'react-native-svg';

const { width } = Dimensions.get('window');

export default function PowertrackScreen() {
  const glowScale = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.18)).current;
  const iconBounce = useRef(new Animated.Value(0)).current;
  const titleFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glowScale, {
            toValue: 1.12,
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.26,
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(glowScale, {
            toValue: 1,
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.16,
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(iconBounce, {
          toValue: -6,
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(iconBounce, {
          toValue: 0,
          duration: 700,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.timing(titleFade, {
      toValue: 1,
      duration: 900,
      delay: 400,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [glowScale, glowOpacity, iconBounce, titleFade]);

  return (
    <View style={styles.container}>
      <View style={styles.centerWrap}>
        <Animated.View
          style={[
            styles.glow,
            {
              transform: [{ scale: glowScale }],
              opacity: glowOpacity,
            },
          ]}
        />

        <Animated.View
          style={[
            styles.square,
            {
              transform: [{ translateY: iconBounce }],
            },
          ]}
        >
          <Svg width={72} height={88} viewBox="0 0 72 88" fill="none">
            <Polygon points="34,4 20,46 34,46 26,84 56,40 40,40 52,4" fill="#ffffff" />
            <Line x1="10" y1="72" x2="62" y2="72" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            <Line x1="8" y1="78" x2="64" y2="78" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            <Line x1="16" y1="66" x2="56" y2="66" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </Svg>
        </Animated.View>

        <Animated.Text
          style={[
            styles.title,
            {
              opacity: titleFade,
              transform: [
                {
                  translateY: titleFade.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            },
          ]}
        >
          POWERTRACK
        </Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0c0d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: Math.min(width * 0.6, 320),
    height: Math.min(width * 0.6, 320),
    backgroundColor: '#ffbf00',
    borderRadius: 200,
    opacity: 0.18,
  },
  square: {
    width: 140,
    height: 140,
    backgroundColor: '#24272a',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ffbf00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  title: {
    marginTop: 28,
    color: '#ffbf00',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 6,
  },
});
