import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPortfolioBootstrap } from '@/store/slices/portfolioSlice';

export function usePortfolioBootstrap() {
  const dispatch = useDispatch();
  const portfolio = useSelector((state) => state.portfolio);

  useEffect(() => {
    if (portfolio.status === 'idle') {
      dispatch(fetchPortfolioBootstrap());
    }
  }, [dispatch, portfolio.status]);

  const reload = () => dispatch(fetchPortfolioBootstrap());

  return {
    ...portfolio,
    reload,
  };
}

