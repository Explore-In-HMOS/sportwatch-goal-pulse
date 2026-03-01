import { PHONE_APP_FINGERPRINT, PHONE_APP_PACKAGE_NAME } from '../../constants/constants.js'
import { P2pClient, Message, Builder } from '../../wearenginesdk/wearengine.js'
import file from '@system.file';
import router from '../../common/js/router.js';

let p2pClient = new P2pClient();

export default {
    data: {
        leagueName: '',
        country: '',
        standings: [],
        infoMessage: '',
        parsed : ''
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
                    const uri = that.normalizeReceivedUri(data.name);
                    console.info('[P2P] Data received');
                    file.readText({
                        uri: uri,
                        success(res) {
                            that.parsed = res.text
                            that.parseStandingData(res.text);
                        },
                        fail() {
                            that.infoMessage = 'File read error';
                        }
                    });
                } else {
                    let jsonStr = typeof data === 'string'
                        ? data
                        : JSON.stringify(data);

                    that.parseStandingData(jsonStr);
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
    goBack(event) {
        if (event.direction === 'right') {
            router.go('pages/index/index');
        }
    },
    sendPageRequest() {

        let builder = new Builder();
        builder.setDescription(JSON.stringify({
            type: "PAGE_OPEN",
            page: "STANDINGS"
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

    parseStandingData(jsonStr) {
        try {
            let parsed = JSON.parse(jsonStr);
            if (!parsed?.league?.standings[0]?.length) {
                console.error("Standings missing");
                this.standings = [];
                return;
            }
            this.leagueName = parsed.league.name ?? '';
            this.country = parsed.league.country ?? '';
            this.standings = parsed.league.standings[0];

        } catch (e) {
            console.error(`JSON PARSE ERROR: ${e.message}`);
        }
    }
}