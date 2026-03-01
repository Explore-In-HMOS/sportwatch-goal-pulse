import { PHONE_APP_FINGERPRINT, PHONE_APP_PACKAGE_NAME } from '../../constants/constants.js'
import { P2pClient, Message, Builder } from '../../wearenginesdk/wearengine.js'
import file from '@system.file';
import router from '@system.router';

let p2pClient = new P2pClient();

export default {
    data: {
        newsList: [],
        infoMessage: '',
        parsed: ''
    },

    onInit() {
        p2pClient.setPeerPkgName(PHONE_APP_PACKAGE_NAME);
        p2pClient.setPeerFingerPrint(PHONE_APP_FINGERPRINT);
        this.registerMessage();
    },

    registerMessage() {
        let that = this;

        p2pClient.registerReceiver({
            onSuccess() {
                console.info('[P2P] Receiver registered');
                that.sendPageRequest();
            },
            onFailure() {
                console.error('[P2P] Receiver failed');
            },
            onReceiveMessage(data) {
                console.info('[P2P] Data received');

                if (data && typeof data === 'object' && data.isFileType) {
                    console.info(`[P2P] File received: ${data.name}`);

                    setTimeout(() => {
                        const uri = that.normalizeReceivedUri(data.name);

                        file.readText({
                            uri: uri,
                            success(res) {
                                console.info('[P2P] File read success');
                                that.parseNewsData(res.text);
                            },
                            fail(err) {
                                console.error('[P2P] File read failed');
                                that.infoMessage = 'File read error';
                            }
                        });
                    }, 500);
                } else {
                    let jsonStr = typeof data === 'string' ? data : JSON.stringify(data);
                    that.parseNewsData(jsonStr);
                }
            }
        });
    },

    normalizeReceivedUri(nameOrUri) {
    if (!nameOrUri) {
        return '';
    }
    if (nameOrUri.startsWith('internal://')) {
        return nameOrUri;
    }
    const cleaned = nameOrUri.startsWith('/') ? nameOrUri.slice(1) : nameOrUri;
    return `internal://app/${cleaned}`;
    },

    sendPageRequest() {
        let builder = new Builder();
        builder.setDescription(JSON.stringify({
            type: "PAGE_OPEN",
            page: "NEWS"
        }));

        let message = new Message();
        message.builder = builder;

        p2pClient.send(message, {
            onSuccess() {
                console.info("Page request sent");
            },
            onFailure() {
                console.error("Page request failed");
            }
        });
    },

    parseNewsData(jsonStr) {
        try {
            let parsed = JSON.parse(jsonStr);
            if (!parsed.results || parsed.results.length === 0) {
                console.error("News missing");
                this.newsList = [];
                return;
            }

            this.newsList = [];
            for (let i = 0; i < parsed.results.length; i++) {
                let item = parsed.results[i];

                let source = item.creator[0];
                if (source.indexOf("&#231;") >= 0) {
                    source = source.replace("&#231;", "c");
                }

                this.newsList.push({
                    id: item.article_id,
                    title: item.title,
                    description: item.description,
                    source: source.toUpperCase()
                });
            }

        } catch (e) {
            console.error(`JSON PARSE ERROR: ${e.message}`);
        }
    },

    goBack(event) {
        if (event.direction === 'right') {
            router.go('pages/index/index');
        }
    }
}