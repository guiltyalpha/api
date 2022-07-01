import React, { useRef } from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';

import { Icon, Tooltip } from '@components';

import { NumberInput } from '../number-input';

import st from './calculator.module.css';

type Props = {
  isNFT: boolean
  tokenCurrency: string
  tokenInputValue: string
  currencyError: string
  tokenError: string
  currencyInputValue: string
  currency: string
  onTokenChange: () => any
  onCurrencyChange: () => any
  getDecimalScale: () => number
};

export const Calculator = ({
  isNFT,
  tokenCurrency,
  tokenInputValue,
  currencyError,
  tokenError,
  currencyInputValue,
  currency,
  onTokenChange,
  onCurrencyChange,
  getDecimalScale,
}: Props) => {
  return (
    <div className={ st.calculator }>
      <div className={ classnames(st.form, { [st.error]: tokenError || currencyError } ) }>
        <Box className={ classnames(st['input-wrap'], { [st.disabled]: isNFT }) }>
          <Tooltip
            value={ currencyInputValue !== 'NaN' ? currencyInputValue : '' }
            placement="top"
            arrow
          >
            <div className={ st.input }>
              <NumberInput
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
                onClick={ () => console.log('max logic') }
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
            value={ tokenInputValue }
            placement="top"
            arrow
          >
            <div className={ st.input }>
              <NumberInput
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
              onClick={ () => console.log('max logic') }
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
  )
};
