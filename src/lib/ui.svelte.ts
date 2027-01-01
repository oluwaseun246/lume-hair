/** Global overlay state: cart drawer, search panel and sign-in modal are mounted once in the root layout. */
export type AuthMode = 'signin' | 'register' | 'forgot';

class UI {
	cartOpen = $state(false);
	searchOpen = $state(false);
	authOpen = $state(false);
	authMode = $state<AuthMode>('signin');
	/** Message shown at the top of the sign-in modal when it opens (e.g. an expired email link). */
	authNotice = $state('');

	openCart() {
		this.closeAll();
		this.cartOpen = true;
	}

	openSearch() {
		this.closeAll();
		this.searchOpen = true;
	}

	openAuth(mode: AuthMode = 'signin', notice = '') {
		this.closeAll();
		this.authMode = mode;
		this.authNotice = notice;
		this.authOpen = true;
	}

	closeAll() {
		this.cartOpen = false;
		this.searchOpen = false;
		this.authOpen = false;
	}
}

export const ui = new UI();
