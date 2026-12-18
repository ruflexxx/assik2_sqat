const fs = require('fs');

// automationexercise.com shows google ads that sometimes cover buttons,
// so before clicking I just remove them from the page
async function removeAds(driver) {
  await driver.executeScript(`
    document.querySelectorAll('ins, iframe, .grippy-host, [id^="aswift"]')
      .forEach(el => el.remove());
  `);
}

// saves a screenshot into the screenshots folder (I use them in the report)
async function saveScreenshot(driver, name) {
  if (!fs.existsSync('screenshots')) fs.mkdirSync('screenshots');
  await removeAds(driver); // so ads do not cover the page
  let image = await driver.takeScreenshot();
  fs.writeFileSync('screenshots/' + name + '.png', image, 'base64');
}

module.exports = { removeAds, saveScreenshot };
