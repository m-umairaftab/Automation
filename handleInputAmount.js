const BigNumber = require("bignumber.js");
const ethers = require("ethers");

class CurrencyAmount {
  constructor(wei, decimals = 0, isWei = true) {
    this.decimals = decimals;
    this._decimals = new BigNumber(10).exponentiatedBy(decimals);

    if (isWei) {
      this.wei = new BigNumber(wei);
    } else {
      this.wei = new BigNumber(wei).multipliedBy(this._decimals);
    }
  }

  toEther() {
    return this.wei.dividedBy(this._decimals);
  }

  toWei() {
    return this.wei;
  }

  format() {
    const value = this.wei.dividedBy(this._decimals);
    return value?.toFormat(value?.isInteger() ? 0 : this.decimals);
  }

  fixed(decimals) {
    return this.wei
      .dividedBy(this._decimals)
      .toFixed(decimals ? decimals : this.decimals);
  }

  truncate(decimals) {
    const exponentiatedDecimals = new BigNumber(10).exponentiatedBy(
      decimals ?? this._decimals
    );
    const amount = this.toEther()
      .multipliedBy(exponentiatedDecimals)
      .toNumber();
    return new BigNumber(Math.trunc(amount)).dividedBy(exponentiatedDecimals);
  }

  toParseUnits() {
    const fromAmount = this.wei.toString();
    const isDecimalAmount = this.wei?.toString()?.indexOf(".");
    const limitedAmount = /e18/.test(fromAmount)
      ? fromAmount.slice(0, isDecimalAmount + 136)
      : fromAmount.slice(0, isDecimalAmount + 19);
    return ethers.parseUnits(limitedAmount.toString(), Number(this.decimals));
  }

  times() {
    return this.wei.times(this._decimals);
  }

  isNullOrZero() {
    return this.wei.isNaN() || this.wei.isZero();
  }
}

// module.exports = CurrencyAmount;

function handleInputAmount(amount, decimals) {
  return new CurrencyAmount(
    new CurrencyAmount(amount || 0, decimals).times().toString(10)
  ).fixed();
}

module.exports = { handleInputAmount };
