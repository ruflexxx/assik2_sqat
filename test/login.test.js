// Task 2 - Login and Logout
// site: https://automationexercise.com/login

const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const { removeAds, saveScreenshot } = require('./helper');

// test user (new email every run so it is always free)
const user = {
  name: 'Radmir Test',
  email: 'radmir.test' + Date.now() + '@mail.com',
  password: 'Test12345',
};

describe('Login / Logout test (automationexercise)', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    // first I create the account using the site API (so login has a real user)
    let form = new URLSearchParams({
      name: user.name, email: user.email, password: user.password,
      title: 'Mr', birth_date: '10', birth_month: '5', birth_year: '2003',
      firstname: 'Radmir', lastname: 'Test', company: 'AITU',
      address1: 'Street 1', address2: '', country: 'Canada',
      zipcode: '010000', state: 'Astana', city: 'Astana', mobile_number: '87001234567',
    });
    let res = await fetch('https://automationexercise.com/api/createAccount', { method: 'POST', body: form });
    let json = await res.json();
    console.log('      create account: ' + json.message);

    driver = await new Builder().forBrowser('chrome').build();
    await driver.manage().window().maximize();
  });

  after(async function () {
    await driver.quit();
    // delete the test account after the test
    let form = new URLSearchParams({ email: user.email, password: user.password });
    await fetch('https://automationexercise.com/api/deleteAccount', { method: 'DELETE', body: form });
  });

  it('should not login with wrong password', async function () {
    await driver.get('https://automationexercise.com/login');
    await removeAds(driver);
    await driver.findElement(By.css("input[data-qa='login-email']")).sendKeys(user.email);
    await driver.findElement(By.css("input[data-qa='login-password']")).sendKeys('wrongpass');
    await driver.findElement(By.css("button[data-qa='login-button']")).click();

    let error = await driver.wait(
      until.elementLocated(By.xpath("//p[contains(text(),'incorrect')]")), 10000
    );
    assert.strictEqual(await error.getText(), 'Your email or password is incorrect!');
  });

  it('should login with correct email and password', async function () {
    await driver.get('https://automationexercise.com/login');
    await removeAds(driver);
    await driver.findElement(By.css("input[data-qa='login-email']")).sendKeys(user.email);
    await driver.findElement(By.css("input[data-qa='login-password']")).sendKeys(user.password);
    await driver.findElement(By.css("button[data-qa='login-button']")).click();

    // after login the header shows "Logged in as <name>"
    let loggedIn = await driver.wait(
      until.elementLocated(By.xpath("//a[contains(.,'Logged in as')]")), 10000
    );
    assert.strictEqual(await loggedIn.getText(), 'Logged in as ' + user.name);
    await saveScreenshot(driver, "2_logged_in");
  });

  it('should logout', async function () {
    await removeAds(driver);
    // simple locator - link text
    await driver.findElement(By.linkText('Logout')).click();

    // after logout we are back on login page and "Signup / Login" link is visible
    await driver.wait(until.urlContains('/login'), 10000);
    let loginLink = await driver.findElement(By.xpath("//a[@href='/login']"));
    assert.ok((await loginLink.getText()).includes('Signup / Login'));

    let logoutLinks = await driver.findElements(By.linkText('Logout'));
    assert.strictEqual(logoutLinks.length, 0);
    await saveScreenshot(driver, "3_logged_out");
  });
});
