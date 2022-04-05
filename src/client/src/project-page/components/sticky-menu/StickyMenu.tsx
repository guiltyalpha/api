import React from 'react';
import { Box } from '@mui/material';
import { NumberFormatValues } from 'react-number-format';

import './StickyMenu.scss';
import { Button, Icon } from '@shared/components';
import { NumberInput } from '@base/project-page/components';
import { LoadingStatus } from '@shared/models';

function StickyMenu(
  props: {
    saleDate: string,
    minMaxAllocation: string,
    availableAllocation: string,
    tokenAvatar: string,
    tokenSymbol: string
    projectCurrencyIcon: string,
    hardcap: string,
    collected: string,
    currency: string | null,
    progress: string,
    pricePerToken: string,
    isNFT: boolean,
    status: LoadingStatus,
    showInputs: boolean,
    buttonName: string,
    disabled: boolean,
    onButtonClick: (error: React.RefObject<HTMLElement>) => () => void,
    onTokenChange: (input: React.RefObject<HTMLInputElement>, error: React.RefObject<HTMLElement>) => (data: NumberFormatValues) => void,
    onCurrencyChange: (input: React.RefObject<HTMLInputElement>, error: React.RefObject<HTMLElement>) => (data: NumberFormatValues) => void,
  }) {
  const tokenCurrency = props.isNFT ? 'NFT' : props.tokenSymbol;
  const currency = props.isNFT ? 'NFT' : props.currency;
  const balanceFontSizeClass = props.hardcap?.length < 11 ? 'c-font-40-48' : 'c-font-20-28';
  const balanceClasses = `${balanceFontSizeClass} c-flex c-flex-items-center`;

  const tokenInput: React.RefObject<HTMLInputElement> = React.createRef();
  const tokenError: React.RefObject<HTMLElement> = React.createRef();
  const currencyInput: React.RefObject<HTMLInputElement> = React.createRef();
  const currencyError: React.RefObject<HTMLElement> = React.createRef();
  const error: React.RefObject<HTMLElement> = React.createRef();

  return (
    <div className="c-sticky-menu">
      <div className={balanceClasses}>
        {!!props.projectCurrencyIcon &&
          <img className="c-token-avatar c-vertical-middle" src={props.projectCurrencyIcon} alt={props.currency}/>
        }
        <Box ml={1.25}>{props.hardcap} {currency}</Box>
      </div>
      <Box mt={2}>
        {props.saleDate && (
          <Box mt={1.25} className="c-flex-between c-flex-items-center">
            <span className="c-text-gray c-font-16-22">Sale date:</span>
            <span className="c-font-16-22 c-nowrap">{props.saleDate}</span>
          </Box>
        )}
        <Box mt={1.25} className="c-flex-between c-flex-items-center">
          <span className="c-text-gray c-font-16-22">Price:</span>
          <span className="c-font-16-22 c-nowrap">{`1 ${tokenCurrency} = ${props.pricePerToken} ${props.currency}`}</span>
        </Box>
        <Box mt={1.25} className="c-flex-between c-flex-items-center">
          <span className="c-text-gray c-font-16-22">Min/Max allocation:</span>
          <span className="c-font-16-22 c-nowrap">{props.minMaxAllocation} {currency}</span>
        </Box>
        {!!props.availableAllocation && props.showInputs && (
          <Box mt={1.25} className="c-flex-between c-flex-items-center">
            <span className="c-text-gray c-font-16-22">Available allocation:</span>
            <span className="c-font-16-22 c-nowrap">{props.availableAllocation} {currency}</span>
          </Box>
        )}
        <>
          <Box mt={3.75} className="c-flex-between">
            <span className="c-font-16-22">{props.collected} / {props.hardcap}</span>
            <span className="c-font-16-22">{props.progress}</span>
          </Box>
          <Box mt={0.5} className="c-progress-bar">
            <div className="c-progress" style={{ width: props.progress }} />
          </Box>
        </>
        {props.showInputs &&
          <>
            <Box mt={2.5} className="c-text-field-wrap">
              <div className="c-text-field-currency c-font-20-28">
                {!props.isNFT && !!props.tokenAvatar &&
                  <img className="c-token-avatar c-vertical-middle" src={props.tokenAvatar} alt={tokenCurrency} />
                } <span className="c-vertical-middle">{tokenCurrency}</span>
              </div>
              <NumberInput
                decimalScale={props.isNFT ? 0 : 2}
                className="c-text-field c-full-width"
                inputRef={tokenInput}
                onValueChange={props.onTokenChange(currencyInput, tokenError)}
              />
              {props.isNFT &&
                <Box mt={0.5} className="c-font-14-20 c-text-error" ref={tokenError}/>
              }
            </Box>
            <Box mt={0.5} className="c-text-center">
              {!props.isNFT &&
                <Icon name="arrows-exchange" className="c-vertical-middle"/>
              }
              {props.isNFT &&
                <Icon name="arrow-down-exchange" className="c-vertical-middle"/>
              }
            </Box>
            <Box mt={0.5} className="c-text-field-wrap">
              <div className="c-text-field-currency c-font-20-28">
                {!!props.projectCurrencyIcon &&
                  <img className="c-token-avatar c-vertical-middle" src={props.projectCurrencyIcon} alt={props.currency}/>
                } <span className="c-vertical-middle">{props.currency}</span>
              </div>
              <NumberInput
                decimalScale={2}
                disabled={props.isNFT}
                className="c-text-field c-full-width"
                inputRef={currencyInput}
                onValueChange={props.onCurrencyChange(tokenInput, currencyError)}
              />
              {!props.isNFT &&
                <Box mt={0.5} className="c-font-14-20 c-text-error" ref={currencyError}/>
              }
            </Box>
          </>
        }
        <Box mt={2.5}>
          <Button
            className="c-full-width"
            type="primary"
            loading={props.status === 'pending'}
            // disabled={props.disabled && props.status === 'fulfilled'}
            onClick={props.onButtonClick(error)}
          >
            {props.buttonName}
          </Button>
          <Box mt={0.5} className="c-font-14-20 c-text-error" ref={error}/>
        </Box>
      </Box>
    </div>
  );
}

export default StickyMenu;
