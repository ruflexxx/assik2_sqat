// Task 3 - Book a flight with title checkpoints
// site: https://blazedemo.com/

const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const { saveScreenshot } = require('./helper');

describe('Book a flight (blazedemo)', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build();
    await driver.manage().window().maximize();
  });

  after(async function () {
    await driver.quit();
  });

  it('should book a flight from Paris to London', async function () {
    // 1. home page
    await driver.get('https://blazedemo.com/');
    assert.strictEqual(await driver.getTitle(), 'BlazeDemo'); // title checkpoint 1

    // choose cities (simple locator - by name)
    await driver.findElement(By.name('fromPort')).sendKeys('Paris');
    await driver.findElement(By.name('toPort')).sendKeys('London');
    await driver.findElement(By.css("input[type='submit']")).click();

    // 2. reserve page - list of flights
    await driver.wait(until.titleIs('BlazeDemo - reserve'), 10000); // title checkpoint 2
    let header = await driver.findElement(By.tagName('h3'));
    assert.strictEqual(await header.getText(), 'Flights from Paris to London:');
    await saveScreenshot(driver, "4_reserve_page");

    // choose the first flight (xpath)
    await driver.findElement(By.xpath("(//input[@value='Choose This Flight'])[1]")).click();

    // 3. purchase page - fill the form
    await driver.wait(until.titleIs('BlazeDemo Purchase'), 10000); // title checkpoint 3
    await driver.findElement(By.id('inputName')).sendKeys('Radmir Test');
    await driver.findElement(By.id('address')).sendKeys('Mangilik El 55');
    await driver.findElement(By.id('city')).sendKeys('Astana');
    await driver.findElement(By.id('state')).sendKeys('Astana');
    await driver.findElement(By.id('zipCode')).sendKeys('010000');
    await driver.findElement(By.css('#cardType')).sendKeys('Visa');
    await driver.findElement(By.css('#creditCardNumber')).sendKeys('4111111111111111');
    await driver.findElement(By.id('nameOnCard')).sendKeys('Radmir Test');
    await saveScreenshot(driver, "5_purchase_form");
    await driver.findElement(By.xpath("//input[@value='Purchase Flight']")).click();

    // 4. confirmation page
    await driver.wait(until.titleIs('BlazeDemo Confirmation'), 10000); // title checkpoint 4
    let thanks = await driver.findElement(By.css('.container h1'));
    assert.strictEqual(await thanks.getText(), 'Thank you for your purchase today!');
    await saveScreenshot(driver, "6_confirmation");

    // print booking id from the table
    let id = await driver.findElement(By.xpath("//td[text()='Id']/following-sibling::td")).getText();
    console.log('      booking id: ' + id);
    assert.ok(id.length > 0);
  });
});
