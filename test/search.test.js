// Task 1 - Search functionality
// site: https://automationexercise.com/products

const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const { removeAds, saveScreenshot } = require('./helper');

describe('Search test (automationexercise)', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build();
    await driver.manage().window().maximize();
  });

  after(async function () {
    await driver.quit();
  });

  it('should find products when I search "jeans"', async function () {
    await driver.get('https://automationexercise.com/products');
    await removeAds(driver);

    // simple locator - by id
    let searchBox = await driver.findElement(By.id('search_product'));
    await searchBox.sendKeys('jeans');
    await driver.findElement(By.id('submit_search')).click();

    // xpath - wait for the "Searched Products" title
    let title = await driver.wait(
      until.elementLocated(By.xpath("//h2[contains(text(),'Searched Products')]")),
      10000
    );
    assert.strictEqual((await title.getText()).toUpperCase(), 'SEARCHED PRODUCTS');

    // css selector - all product names in the result
    let products = await driver.findElements(By.css('.productinfo p'));
    console.log('      found products: ' + products.length);
    assert.ok(products.length > 0, 'no products found');

    // every product name must contain the word "jeans"
    for (let p of products) {
      let name = await p.getText();
      assert.ok(name.toLowerCase().includes('jeans'), 'wrong product: ' + name);
    }
    await driver.executeScript('arguments[0].scrollIntoView()', title);
    await saveScreenshot(driver, "1_search_result");
  });

  it('should show nothing for a word that does not exist', async function () {
    await driver.get('https://automationexercise.com/products');
    await removeAds(driver);
    await driver.findElement(By.name('search')).sendKeys('qwertyzzz123');
    await driver.findElement(By.css('#submit_search')).click();

    await driver.wait(until.urlContains('search=qwertyzzz123'), 10000);
    let products = await driver.findElements(By.css('.productinfo p'));
    assert.strictEqual(products.length, 0);
  });
});
