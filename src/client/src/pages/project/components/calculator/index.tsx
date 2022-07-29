import React, { RefObject, useEffect, useMemo, useState } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { Box } from '@mui/material';
import classnames from 'classnames';

import { GetProject } from '@common/interfaces';
import { ProjectSale, WalletTokenData } from '@models';
import { Icon, Tooltip } from '@components';
import { HelperService } from '@services';

import { NumberInput } from '../number-input';

import st from './calculator.module.css';

const STABLECOIN_UNITS = [
  'USDT',
  'BUSD',
];

type Props = {
  project: GetProject
  sale: ProjectSale
  totalAllocation: number
  availableAllocation: number
  tokenCurrency: string
  tokenInputValue: string
  currencyError: string
  tokenError: string
  currencyInputValue: string
  allowanceInfo: WalletTokenData
  setTokenInputValue: React.Dispatch<React.SetStateAction<string>>
  setCurrencyInputValue: React.Dispatch<React.SetStateAction<string>>
  setTokenError: React.Dispatch<React.SetStateAction<string>>
  setCurrencyError: React.Dispatch<React.SetStateAction<string>>
  setIsStickyMenuInvalid: React.Dispatch<React.SetStateAction<boolean>>
};

export const Calculator = ({
  project,
  sale,
  totalAllocation,
  availableAllocation,
  tokenCurrency,
  tokenInputValue,
  currencyError,
  tokenError,
  currencyInputValue,
  allowanceInfo,
  setTokenInputValue,
  setCurrencyInputValue,
  setTokenError,
  setCurrencyError,
  setIsStickyMenuInvalid,
}: Props) => {
  const [isCurrencyTooltipEnabled, setCurrencyTooltipEnabled] = useState<boolean>(false);
  const [isTokenTooltipEnabled, setTokenTooltipEnabled] = useState<boolean>(false);

  const decimalScale = useMemo(() => {
    return STABLECOIN_UNITS.includes(project.projectCurrency) ? 2 : 6;
  }, [project.projectCurrency]);

  const tooltipCurrencyInputHelperRef: RefObject<HTMLDivElement> = React.createRef();
  const tooltipTokenInputHelperRef: RefObject<HTMLDivElement> = React.createRef();
  const currencyInputRef: RefObject<HTMLInputElement> = React.createRef();
  const tokenInputRef: RefObject<HTMLInputElement> = React.createRef();

  const validateOnTokenChange = (value: number | null, currency: number): void => {
    if (!project || value === null) return;

    setTokenError('');
    setCurrencyError('');
    setIsStickyMenuInvalid(false);

    if (currency > (allowanceInfo.balance)) {
      setIsStickyMenuInvalid(true);
      setCurrencyError('Not enough money on balance to participate in pre-sale');
    }

    if (project.isNFT) {
      if (sale.minAllocation && value < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setTokenError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');

        return;
      }

      if (value > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        setIsStickyMenuInvalid(true);
        setTokenError('Available allocation exceeded');

        return;
      }
    } else {
      if (sale.minAllocation && currency < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');

        return;
      }

      if (currency > availableAllocation || currency > (sale.hardCap - totalAllocation)) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('Available allocation exceeded');

        return;
      }
    }

    return;
  };

  const validateOnCurrencyChange = (value: number | null, token: number): void => {
    if (!project || value === null) return;

    setTokenError('');
    setCurrencyError('');
    setIsStickyMenuInvalid(false);

    if (value > (allowanceInfo.balance)) {
      setIsStickyMenuInvalid(true);
      setCurrencyError('Not enough money on balance to participate in pre-sale');
    }

    if (project.isNFT) {
      if (sale.minAllocation && token < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setTokenError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');

        return;
      }

      if (token > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        setIsStickyMenuInvalid(true);
        setTokenError('Available allocation exceeded');

        return;
      }
    } else {
      if (sale.minAllocation && value < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');

        return;
      }

      if (value > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('Available allocation exceeded');

        return;
      }
    }

    return;
  };

  const onTokenChange = () => {
    return (data: NumberFormatValues, sourceInfo?: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      setTokenInputValue(formattedValue);

      if (sourceInfo?.source === 'prop') return;

      const value = sale?.pricePerToken ? sale.pricePerToken * floatValue : 0;
      const rounderIndex = STABLECOIN_UNITS.includes(project.projectCurrency) ? 100 : 1000000;
      const inputValue = value === 0 ? '' : Math.ceil(value * rounderIndex) / rounderIndex;

      setCurrencyInputValue(HelperService.addNumberSeparator(inputValue));
      validateOnTokenChange(data.floatValue, value);
    };
  };

  const onCurrencyChange = () => {
    return (data: NumberFormatValues, sourceInfo?: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      if (sourceInfo?.source === 'prop') return;

      setCurrencyInputValue(formattedValue);

      const value = sale?.pricePerToken ? floatValue / sale.pricePerToken : 0;
      const inputValue = value === 0 ? '' : Math.floor(value * 100) / 100;

      setTokenInputValue(HelperService.addNumberSeparator(inputValue));
      validateOnCurrencyChange(data.floatValue, value);
    };
  };

  const onMaxClick = () => {
    const value = availableAllocation > (sale.hardCap - totalAllocation) ? sale.hardCap - totalAllocation : availableAllocation;

    if (value < 0.00001) return;

    const formattedValue = HelperService.addNumberSeparator(value);
    const changeFn = project.isNFT ? onTokenChange() : onCurrencyChange();

    changeFn({ floatValue: value, formattedValue, value: formattedValue });
  };

  useEffect(() => {
    setCurrencyTooltipEnabled(tooltipCurrencyInputHelperRef.current.offsetWidth > currencyInputRef.current.offsetWidth - 24);
  }, [tooltipCurrencyInputHelperRef, currencyInputRef]);

  useEffect(() => {
    setTokenTooltipEnabled(tooltipTokenInputHelperRef.current.offsetWidth > tokenInputRef.current.offsetWidth - 24);
  }, [tooltipTokenInputHelperRef, tokenInputRef]);

  return (
    <div className={ st.calculator }>
      <div className={ classnames(st.form, { [st.error]: tokenError || currencyError } ) }>
        <Box className={ classnames(st['input-wrap'], { [st.disabled]: project.isNFT }) }>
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
                decimalScale={ decimalScale }
                disabled={ project.isNFT }
                value={ currencyInputValue }
                onValueChange={ onCurrencyChange() }
              />

              <p className={ classnames(st['text-field-text'], 'c-font-16-22') }>{ project.projectCurrency }</p>
            </div>
          </Tooltip>

          { !project.isNFT && (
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
          <div className={ st.icon } style={ { transform: project.isNFT && 'rotate(90deg)' } }>
            <Icon name={ project.isNFT ? 'link-arrow-left' : 'arrows-exchange' } size={ project.isNFT ? '16' : '20' } />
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
                decimalScale={ project.isNFT ? 0 : 2 }
                value={ tokenInputValue }
                onValueChange={ onTokenChange() }
              />

              <p className={ classnames(st['text-field-text'], 'c-font-16-22') }>{ project.isNFT ? 'NFT' : tokenCurrency }</p>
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
