import { createSlice } from '@reduxjs/toolkit';

export interface DevVerificationState {
  dispatchCount: number;
}

const initialState: DevVerificationState = {
  dispatchCount: 0,
};

/**
 * Temporary infrastructure verification slice for Issue #4.
 * Used solely to verify `ReduxProvider`, `useAppDispatch`, and `useAppSelector`
 * before feature slices are introduced in subsequent issues.
 */
export const devVerificationSlice = createSlice({
  name: 'devVerification',
  initialState,
  reducers: {
    incrementVerificationDispatch: (state) => {
      state.dispatchCount += 1;
    },
    resetVerificationDispatch: (state) => {
      state.dispatchCount = 0;
    },
  },
});

export const {
  incrementVerificationDispatch,
  resetVerificationDispatch,
} = devVerificationSlice.actions;

export const devVerificationReducer = devVerificationSlice.reducer;
