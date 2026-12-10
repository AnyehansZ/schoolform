import { Image } from 'react-native';

const icons = {
  home: require('../../assets/icons/home.png'),
  planner: require('../../assets/icons/planner.png'),
  more: require('../../assets/icons/more.png'),
  courses: require('../../assets/icons/courses.png'),
  portal: require('../../assets/icons/portal.png'),
  next: require('../../assets/icons/next.png'),
  plus: require('../../assets/icons/plus.png'),
};

export type IconName = keyof typeof icons;

export function Icon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  return <Image source={icons[name]} accessible={false} style={{ width: size, height: size, tintColor: color }} />;
}
