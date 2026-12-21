# Redirect only the initial shell's startup files. Restore the user's own ZDOTDIR.
typeset -g _pip_init=$ZDOTDIR
if [[ $PIPSHELL_HAS_ZDOTDIR = yes ]]; then
  export ZDOTDIR=$PIPSHELL_ORIGINAL
else
  unset ZDOTDIR
fi
unset PIPSHELL_ORIGINAL PIPSHELL_HAS_ZDOTDIR
[[ -r ${ZDOTDIR-$HOME}/.zshenv ]] && source "${ZDOTDIR-$HOME}/.zshenv"
typeset -g _pip_old=${ZDOTDIR-} _pip_set=${+ZDOTDIR}
export ZDOTDIR=$_pip_init
