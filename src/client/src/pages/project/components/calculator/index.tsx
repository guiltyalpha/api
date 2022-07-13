import React, { RefObject, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';

import { Icon, Tooltip } from '@components';

import { NumberInput } from '../number-input';

import st from './calculator.module.css';

type Props = {
  isNFT: boolean,
  tokenCurrency: string,
  tokenInputValue: string,
  currencyError: string,
  tokenError: string,
  currencyInputValue: string,
  currency: string,
  getDecimalScale: () => number,
  onTokenChange: () => any,
  onCurrencyChange: () => any,
  onMaxClick: () => void,
};

export const Calculator = ({
  isNFT,
  tokenCurrency,
  tokenInputValue,
  currencyError,
  tokenError,
  currencyInputValue,
  currency,
  getDecimalScale,
  onTokenChange,
  onCurrencyChange,
  onMaxClick,
}: Props) => {
  const [isCurrencyTooltipEnabled, setCurrencyTooltipEnabled] = useState<boolean>(false);
  const [isTokenTooltipEnabled, setTokenTooltipEnabled] = useState<boolean>(false);

  const tooltipCurrencyInputHelperRef: RefObject<HTMLDivElement> = React.createRef();
  const tooltipTokenInputHelperRef: RefObject<HTMLDivElement> = React.createRef();
  const currencyInputRef: RefObject<HTMLInputElement> = React.createRef();
  const tokenInputRef: RefObject<HTMLInputElement> = React.createRef();

  useEffect(() => {
    setCurrencyTooltipEnabled(tooltipCurrencyInputHelperRef.current.offsetWidth > currencyInputRef.current.offsetWidth - 24);
  }, [tooltipCurrencyInputHelperRef, currencyInputRef]);

  useEffect(() => {
    setTokenTooltipEnabled(tooltipTokenInputHelperRef.current.offsetWidth > tokenInputRef.current.offsetWidth - 24);
  }, [tooltipTokenInputHelperRef, tokenInputRef]);

  return (
    <div className={ st.calculator }>
      <div className={ classnames(st.form, { [st.error]: tokenError || currencyError } ) }>
        <Box className={ classnames(st['input-wrap'], { [st.disabled]: isNFT }) }>
          <div className={ st['tooltip-helper'] } ref={ tooltipCurrencyInputHelperRef }>{currencyInputValue}</div>
          <div className={ st['tooltip-helper'] } ref={ tooltipTokenInputHelperRef }>{currencyInputValue}</div>
          <Tooltip
            value={ isCurrencyTooltipEnabled ? currencyInputValue : '' }
            placement="top"
            arrow
          >
            <div className={ st.input }>
              <NumberInput
                getInputRef={ currencyInputRef }
                className={ st['text-field'] }
                decimalScale={ getDecimalScale() }
                disabled={ isNFT }
                value={ currencyInputValue }
                onValueChange={ onCurrencyChange() }
              />

              <p className={ classnames(st['text-field-text'], 'c-font-16-22') }>{ currency }</p>
            </div>
          </Tooltip>

          { !isNFT && (
              <Box className={ st['btn-wrapper'] }>
              <button
                className={ classnames(st.btn, 'c-font-16-22') }
                type="button"
                onClick={ onMaxClick }
              >MAX</button>
            </Box>
          ) }
        </Box>

        <div className={ st.decor }>
          <div className={ st.icon } style={ { transform: isNFT && 'rotate(90deg)' } }>
            <Icon name={ isNFT ? 'link-arrow-left' : 'arrows-exchange' } size={ isNFT ? '16' : '20' } />
          </div>
        </div>

        <Box className={ st['input-wrap'] }>
          <Tooltip
            value={ isTokenTooltipEnabled ? tokenInputValue : '' }
            placement="top"
            arrow
          >
            <div className={ st.input }>
              <NumberInput
                getInputRef={ tokenInputRef }
                className={ st['text-field'] }
                decimalScale={ isNFT ? 0 : 2 }
                value={ tokenInputValue }
                onValueChange={ onTokenChange() }
              />

              <p className={ classnames(st['text-field-text'], 'c-font-16-22') }>{ isNFT ? 'NFT' : tokenCurrency }</p>
            </div>
          </Tooltip>

          <Box className={ st['btn-wrapper'] }>
            <button
              className={ classnames(st.btn, 'c-font-16-22') }
              type="button"
              onClick={ onMaxClick }
            >MAX</button>
          </Box>
        </Box>
      </div>

      { currencyError && (
        <Box
          className="c-font-14-20 c-text-error c-text-center "
          mt={ 0.5 }
        >{ currencyError }</Box>
      ) }

      { tokenError && (
        <Box
          className="c-font-14-20 c-text-error c-text-center "
          mt={ 0.5 }
        >{ tokenError }</Box>
      ) }
    </div>
  );
};
