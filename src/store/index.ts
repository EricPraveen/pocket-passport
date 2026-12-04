import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { authReducer } from '@/features/auth/state/authSlice';
import { completedReducer } from '@/features/completed/state/completedSlice';
import { favouritesReducer } from '@/features/favourites/state/favouritesSlice';
import { baseApi } from '@/services/api/baseApi';
import { themeReducer } from '@/theme/themeSlice';

import { devVerificationReducer } from './devVerificationSlice';

const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  auth: authReducer,
  completed: completedReducer,
  favourites: favouritesReducer,
  theme: themeReducer,
  devVerification: devVerificationReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
  devTools:
    typeof __DEV__ !== 'undefined'
      ? __DEV__
      : process.env.NODE_ENV !== 'production',
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];
