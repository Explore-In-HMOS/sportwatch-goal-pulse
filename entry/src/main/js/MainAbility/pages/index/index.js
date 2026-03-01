
import router from '@system.router';

export default {
    data: {
        showSplash: true,
        showMenu: false
    },

    onInit() {
        this.startSplashTimer();
    },

    startSplashTimer() {
        let that = this;
        setTimeout(function() {
            that.showSplash = false;
            that.showMenu = true;
            console.info('Splash finished');
        }, 3000);
    },

    goStandings() {
        router.replace({ uri: 'pages/standing/standing',
            params: {} });
    },

    goFixture() {
        router.replace({ uri: 'pages/fixture/fixture',
            params: {} });
    },

    goNews() {
        router.replace({ uri: 'pages/news/news',
            params: {} });
    },

    goFavorite() {
        router.replace({ uri: 'pages/favorite/favorite',
            params: {} });
    }
}
