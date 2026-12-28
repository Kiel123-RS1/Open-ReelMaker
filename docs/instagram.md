# Connecting Instagram

You do this once per account. It's free. Until you do it, Open-ReelMaker only rehearses and posts nothing.

Meta moves its buttons around, so a name here may be a little different from what you see. If a step has changed, please open an issue.

## 1. Get the accounts ready

1. **Make your Instagram account professional.** In the Instagram app: Settings, then Account type and tools, then Switch to professional account. Creator and Business both work.
2. **Link it to a Facebook Page.** Instagram's API reaches your account through a Page. If you don't have one, make one at facebook.com/pages/create. It can stay empty. Then open the Page's settings, find Linked accounts, and connect your Instagram account.

## 2. Make your own Meta app

This isn't an app anyone installs. It's how Meta gives you a key.

1. Go to developers.facebook.com, sign in with the Facebook account that runs the Page, and register as a developer.
2. Press **My Apps**, then **Create App**. When it asks for a use case, pick **Manage messaging and content on Instagram**. If it asks for an app type instead, pick **Business**. Any name is fine.
3. In the app's **Dashboard**, open that use case, choose **API setup with Facebook Login**, and press **Add all required permissions**.
4. In the app, open **App settings**, then **Basic**. You'll need the **App ID** and the **App secret** from this page in a moment. Treat the secret like a password.

You don't need to publish the app or send it for review, as long as it only posts to accounts you manage yourself.

## 3. Get a key

1. Open the **Graph API Explorer** (developers.facebook.com/tools/explorer).
2. On the right, choose your app under **Meta App**, and **User Token** under User or Page.
3. Under **Permissions**, add these:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_show_list`
   - `pages_read_engagement`
   - `business_management` as well, only if your Page belongs to a Meta business portfolio
4. Press **Generate Access Token**. When Facebook asks, tick your Page and your Instagram account.
5. Copy the long text in the **Access Token** box.

## 4. Connect it

In Open-ReelMaker, open **Channels**, your channel, then **Instagram**. Paste the App ID, the App secret and the access token, and press **Find my accounts**. Pick the account.

The token you copied stops working within hours. Open-ReelMaker swaps it for a lasting key for that Page and then forgets the App secret. The key is kept in `keys.json` in the `.open-reelmaker` folder of your home folder, readable only by you.

## 5. Try one reel

Approve one reel for a few minutes from now and watch it go out. Look at it from another account too, to be sure everyone can see it.

## More accounts

Make another channel and do step 4 again with the same app. Each channel posts to one account, and an account can only be on one channel.

## If it doesn't work

| It says | Do this |
| --- | --- |
| This key can't see any Facebook Page | Do step 3 again and tick the Page when Facebook asks |
| Your Facebook Page isn't linked to a professional Instagram account yet | Go back to step 1 |
| The key is missing a permission | Do step 3 again with all the permissions |
| Instagram no longer accepts this key | This happens if you change your Facebook password or remove the app. Do steps 3 and 4 again |
| Check Instagram | The answer got lost after the last step. Press **Ask Instagram again**, or look for yourself. It never posts a second time by itself |

## To stop

Press **Disconnect** in the channel, which deletes the key from this computer. To cancel it at Meta's side too, remove the app in your Facebook settings under Business integrations.

## Limits

Instagram allows 100 posts made this way per account in 24 hours. A reel can be 3 seconds to 15 minutes long and up to 300 MB, with a caption of up to 2,200 letters and 30 hashtags. Open-ReelMaker checks these before it asks you to approve.
