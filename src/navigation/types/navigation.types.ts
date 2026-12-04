import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  CountryDetails: {
    countryCode: string;
  };
};

export type BottomTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: undefined;
  CompletedTab: undefined;
};

export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<BottomTabParamList>;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<BottomTabParamList>,
      NativeStackScreenProps<MainStackParamList>
    >
  >;

export type FavouritesTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'FavouritesTab'>,
  NativeStackScreenProps<MainStackParamList>
>;

export type CompletedTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'CompletedTab'>,
  NativeStackScreenProps<MainStackParamList>
>;
